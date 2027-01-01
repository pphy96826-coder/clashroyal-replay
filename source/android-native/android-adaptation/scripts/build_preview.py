#!/usr/bin/env python3
"""Offline local console build. Inputs are read only. Never invokes the bundled runtime."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import struct
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile

KIT = Path(__file__).resolve().parent
APP = Path("source/android-native/android-adaptation")
APK_SHA = "073c0d61d0f2cc5ff37536797540c5a63bcb1da7784cab3cb93a2f0aa9d00bf2"
AAR_SHA = "27bc203135f05b984fc218d5a9c709f0949a19a488615f2349ebdcd9e6f722a2"
JAR_SHA = "26500f21419a84819a5fd034c49405c411796fb3716b33c4d300e3e5110f455d"
BASE = "local.royale.replay.android"
ANDROID = "http://schemas.android.com/apk/res/android"
NS = "{" + ANDROID + "}"
LIB = "lib/arm64-v8a/"
BUNDLES = ("assets/python-runtime", "assets/android-tools")
RUNTIME = [n + s for n in BUNDLES for s in (".zip", ".sha256")] + [
    LIB + "lib" + n + ".so" for n in ("crypto_python", "phone_runtime", "python3.14",
                                     "replay_python", "sqlite3_python", "ssl_python")]
MIB = 1 << 20


def check(ok, message):
    if not ok:
        raise ValueError(message)


def space(path, reserve=0):
    check(shutil.disk_usage(path).free >= 3072 * MIB + reserve,
          "Insufficient free space to retain 3 GiB")


def digest(stream):
    h = hashlib.sha256()
    for chunk in iter(lambda: stream.read(MIB), b""):
        h.update(chunk)
    return h.hexdigest()


def sha(path):
    with path.open("rb") as f:
        return digest(f)


def inputs(root, prefix=""):
    check(root.is_dir() and not root.is_symlink(), "Invalid input directory " + str(root))
    for p in sorted(root.rglob("*")):
        check(not p.is_symlink(), "Symlink input " + str(p))
        if p.is_dir():
            continue
        name = prefix + p.relative_to(root).as_posix()
        check(p.is_file() and "\\" not in name and all(
            x.isprintable() and not x.startswith(".") for x in name.split("/")), "Unsafe path " + name)
        yield name, p


def payload(app, overlay):
    files = dict(inputs(app / "assets", "assets/"))
    reserved = {n.casefold() for n in RUNTIME}
    for n in files:
        check(n.casefold() not in reserved, "Runtime collision " + n)
        reserved.add(n.casefold())
    if overlay is not None:
        for n, p in inputs(overlay):
            check(n.startswith("assets/") or re.fullmatch(LIB + r"lib[A-Za-z0-9_.+-]+\.so", n),
                  "Overlay must contain assets/ or lib/arm64-v8a/lib*.so only: " + n)
            check(n.casefold() not in reserved, "Overlay must be additive: " + n)
            reserved.add(n.casefold())
            if n.startswith(LIB):
                with p.open("rb") as f:
                    head = f.read(20)
                check(head[:6] == b"\x7fELF\x02\x01" and head[16:] == b"\x03\x00\xb7\x00",
                      "Expected AArch64 ELF shared object " + n)
            files[n] = p
    return files


def manifest(source, target, package):
    ET.register_namespace("android", ANDROID)
    tree = ET.parse(source)
    root = tree.getroot()
    check(root.get("package") == BASE, "Unexpected source package")
    root.set("package", package)
    components = []
    for e in root.iter():
        if e.tag not in ("application", "activity", "activity-alias", "service",
                          "receiver", "provider", "instrumentation"):
            continue
        for attr in ("name", "targetActivity", "parentActivityName"):
            value = e.get(NS + attr)
            if value:
                if value.startswith(".") or "." not in value:
                    value = BASE + "." + value.lstrip(".")
                e.set(NS + attr, value)
                components.append(value)
        if e.tag == "instrumentation" and e.get(NS + "targetPackage") == BASE:
            e.set(NS + "targetPackage", package)
    tree.write(target, encoding="utf-8", xml_declaration=True)
    return components, [e.get(NS + "name") for e in root.findall("uses-permission")]


def assemble(path, old, files, dex, expected):
    # aapt2 created only the binary manifest and resource table. The pinned APK
    # is opened read-only, and none of its Java, manifest or signatures are used.
    with zipfile.ZipFile(path, "a") as out:
        check(set(out.namelist()) == {"AndroidManifest.xml", "resources.arsc"}, "Unexpected link output")
        for n in sorted([*RUNTIME, *files, *dex]):
            p = files.get(n) or dex.get(n)
            h = hashlib.sha256()
            info = zipfile.ZipInfo(n)  # fixed DOS epoch, ZIP_STORED including all .so
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            with (p.open("rb") if p else old.open(n)) as src, out.open(info, "w") as dst:
                for block in iter(lambda: src.read(MIB), b""):
                    space(path)
                    h.update(block)
                    dst.write(block)
            check(n not in expected or expected[n] == h.hexdigest(), "Input changed " + n)
            expected[n] = h.hexdigest()
        for stem in BUNDLES:
            check(expected[stem + ".zip"] == old.read(stem + ".sha256").decode("ascii").strip(),
                  "Bundle digest mismatch " + stem)


def verify_payload(apk, expected):
    offsets = {}
    with zipfile.ZipFile(apk) as z, apk.open("rb") as f:
        names = z.namelist()
        check(len(set(names)) == len(names), "Duplicate APK entry")
        actual = {n for n in names if not n.startswith("META-INF/")}
        check(actual == set(expected) | {"AndroidManifest.xml", "resources.arsc"}, "Unexpected APK contents")
        for n, value in expected.items():
            with z.open(n) as src:
                check(digest(src) == value, "Payload mismatch " + n)
            if n.startswith(LIB):
                info = z.getinfo(n)
                f.seek(info.header_offset + 26)
                offset = info.header_offset + 30 + sum(struct.unpack("<HH", f.read(4)))
                check(info.compress_type == 0 and offset % 16384 == 0, "Unaligned library " + n)
                offsets[n] = offset
    return offsets


def build(args):
    repo = args.repo.resolve()
    root = repo / APP if (repo / APP).is_dir() else repo
    app = root / "app"
    sdk, jdk = args.sdk.resolve(), args.jdk.resolve()
    bt = sdk / "build-tools/35.0.0"
    api = sdk / "platforms/android-35/android.jar"
    apk_in, aar = args.base_apk, args.webkit
    out = args.out.resolve()
    check(not args.out.is_symlink() and not out.exists(), "Choose a new output directory")
    check(not out.is_relative_to(repo), "Do not write inside the source tree")
    check(re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+", args.package),
          "Invalid application ID")
    files = payload(app, args.overlay)
    java_src = {n: p for n, p in inputs(app / "src") if n.endswith(".java")}
    check(java_src, "Missing Java sources")
    lock = json.loads((root / "scripts/webkit.lock.json").read_text())
    check(lock["aar_sha256"] == AAR_SHA and lock["classes_sha256"] == JAR_SHA, "WebKit lock mismatch")
    check(sha(aar) == AAR_SHA, "WebKit AAR pin mismatch")
    with zipfile.ZipFile(aar) as archive:
        jar_data = archive.read("classes.jar")
    check(hashlib.sha256(jar_data).hexdigest() == JAR_SHA, "WebKit classes pin mismatch")
    for path in (api, bt / "aapt2", bt / "zipalign", bt / "lib/d8.jar", bt / "lib/apksigner.jar",
                 *(jdk / "bin" / t for t in ("java", "javac", "keytool"))):
        check(path.is_file(), "Missing " + str(path))
    src = {**java_src, "AndroidManifest.xml": app / "AndroidManifest.xml"}
    source_hashes = {n: sha(p) for n, p in src.items()}
    references = {n: count for n, p in java_src.items()
                  if (count := p.read_text().count('getApplicationInfo("' + BASE + '"'))}
    expected = {n: sha(p) for n, p in files.items()}
    estimate = 180 * MIB + sum(p.stat().st_size for p in files.values())
    check(3 * estimate + 40 * MIB < 900 * MIB, "Build exceeds local scratch budget")
    space(KIT, 3 * estimate + 40 * MIB)
    with apk_in.open("rb") as pinned:
        check(digest(pinned) == APK_SHA, "Base APK pin mismatch")
        out.mkdir(mode=0o700, parents=True)
        space(out, 3 * estimate + 40 * MIB)
        with zipfile.ZipFile(pinned) as old, tempfile.TemporaryDirectory(dir=out) as temp:
            tmp = Path(temp)
            env = dict(JAVA_HOME=str(jdk), HOME=temp, TMPDIR=temp, PATH="/usr/bin:/bin",
                       LC_ALL="en_US.UTF-8", TZ="UTC")
            def run(*args, password=None, reserve=0):
                space(out, reserve)
                child = dict(env)
                if password:
                    child["LOCAL_PREVIEW_PASSWORD"] = password
                result = subprocess.run(list(map(str, args)), env=child, cwd=tmp, timeout=180,
                                        stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                                        stderr=subprocess.STDOUT, text=True, errors="replace")
                if result.returncode:
                    msg = "Local test signing failed" if password else short_log(result.stdout)
                    raise ValueError(Path(args[0]).name + " failed\n" + msg)
                return result.stdout

            java = jdk / "bin/java"
            vm = ["-XX:-UsePerfData", "-Duser.home=" + temp, "-Djava.io.tmpdir=" + temp]
            jar, xml = tmp / "webkit.jar", tmp / "AndroidManifest.xml"
            classes, dex = tmp / "classes", tmp / "dex"
            classes.mkdir()
            dex.mkdir()
            jar.write_bytes(jar_data)
            components, perms = manifest(src["AndroidManifest.xml"], xml, args.package)
            run(jdk / "bin/javac", *["-J" + s for s in vm], "-encoding", "UTF-8",
                "-source", "8", "-target", "8", "-proc:none", "-classpath", str(api) + os.pathsep + str(jar),
                "-d", classes, *java_src.values())
            class_files = sorted(classes.rglob("*.class"))
            for name in [*components, BASE + ".NativePython"]:
                check((classes / (name.replace(".", "/") + ".class")).is_file(), "Missing class " + name)
            run(java, *vm, "-cp", bt / "lib/d8.jar", "com.android.tools.r8.D8", "--min-api", "26",
                "--lib", jdk, "--lib", api, "--output", dex, jar, *class_files)
            dex_files = {p.name: p for p in sorted(dex.glob("classes*.dex"))}
            check("classes.dex" in dex_files, "Missing DEX")
            unsigned, aligned = tmp / "unsigned.apk", tmp / "aligned.apk"
            run(bt / "aapt2", "link", "-o", unsigned, "--manifest", xml, "-I", api)
            assemble(unsigned, old, files, dex_files, expected)
            run(bt / "zipalign", "-P", "16", "4", unsigned, aligned, reserve=estimate)
            unsigned.unlink()  # only our just-created scratch file
            # Only this fixed buildkit-owned identity is allowed. No external keystore input.
            local = out.parent / ".preview-signing"
            store, secret = local / "preview.p12", local / "pass"
            if not local.exists():
                local.mkdir(mode=0o700)
                password = secrets.token_hex(32)
                with secret.open("x") as f:
                    f.write(password)
                run(jdk / "bin/keytool", *["-J" + s for s in vm], "-genkeypair", "-keystore", store,
                    "-storetype", "PKCS12", "-alias", "preview", "-keyalg", "RSA", "-keysize", "2048",
                    "-validity", "3650", "-dname", "CN=Offline Console Preview",
                    "-storepass:env", "LOCAL_PREVIEW_PASSWORD", password=password)
            else:
                for path in (local, store, secret):
                    check(not path.is_symlink() and path.stat().st_uid == os.getuid()
                          and path.stat().st_mode & 0o077 == 0, "Unsafe preview identity")
                password = secret.read_text()
            signer = [java, *vm, "-jar", bt / "lib/apksigner.jar"]
            apk = tmp / "console.apk"
            run(*signer, "sign", "--ks", store, "--ks-key-alias", "preview",
                "--ks-pass", "env:LOCAL_PREVIEW_PASSWORD", "--v4-signing-enabled", "false",
                "--out", apk, aligned, password=password, reserve=estimate)
            verified = run(*signer, "verify", "--verbose", "--print-certs", apk)
            run(bt / "zipalign", "-c", "-P", "16", "4", apk)
            offsets = verify_payload(apk, expected)
            badging = run(bt / "aapt2", "dump", "badging", apk)
            check("package: name='" + args.package + "'" in badging and
                  "launchable-activity: name='" + BASE + ".MainActivity'" in badging, "Bad launcher or package")
            check(sorted(perms) == sorted(re.findall(r"^uses-permission: name='([^']+)'", badging, re.M)),
                  "Permission mismatch")
            xmltree = run(bt / "aapt2", "dump", "xmltree", "--file", "AndroidManifest.xml", apk)
            targets = re.findall(r':targetPackage[^=]*="([^"]+)"', xmltree)
            count = len(ET.parse(xml).findall("instrumentation"))
            check(targets == [args.package] * count, "Incorrect instrumentation target")
            check(all('="' + name + '"' in xmltree for name in components), "Missing component")
            check(all(sha(p) == source_hashes[n] for n, p in src.items()), "Source changed while building")
            report = dict(package=args.package, apk="console.apk", sha256=sha(apk), bytes=apk.stat().st_size,
                          java_count=len(java_src), class_count=len(class_files), sources=source_hashes,
                          permissions=perms, components=components, package_lookups=references,
                          instrumentation_count=count, overlay=sorted(n for n,p in files.items()
                                                                      if args.overlay and p.is_relative_to(args.overlay)),
                          base_sha256=APK_SHA, webkit_aar_sha256=AAR_SHA, webkit_jar_sha256=JAR_SHA,
                          preserved=RUNTIME, payload_sha256=expected, native_offsets=offsets,
                          zipalign_16k=True, signature_verified=True, verification=verified.splitlines(),
                          sdk="android-35", build_tools="35.0.0", jdk=run(java, *vm, "-version").splitlines()[0],
                          device_tested=False)
            space(out)
            (out / "build-report.json").write_text(json.dumps(report, indent=2, sort_keys=True) + "\n")
            apk.rename(out / apk.name)
            print(out / apk.name, report["sha256"], "verified")
            if references and args.package != BASE:
                print("Warning: fixed original application ID lookups remain in Java", file=sys.stderr)


def short_log(output):
    return output[:500] + ("\n...\n" + output[-600:] if len(output) > 500 else "")


if __name__ == "__main__":
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    for flag in ("repo", "jdk", "sdk", "base-apk", "webkit", "out"):
        parser.add_argument("--" + flag, type=Path, required=True)
    parser.add_argument("--overlay", type=Path, help="additive project-owned assets/ and lib/arm64-v8a/")
    parser.add_argument("--package", default="local.royale.replay.studio", help="test application ID, leaves Java/JNI names intact")
    try:
        build(parser.parse_args())
    except (OSError, ValueError, zipfile.BadZipFile, subprocess.TimeoutExpired, ET.ParseError, KeyError) as exc:
        sys.exit(str(exc))

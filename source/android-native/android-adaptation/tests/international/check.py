"""Compile the Android console twice and exercise the player flow, without using a device."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
import sys
import tempfile
import zipfile

TESTS = Path(__file__).resolve().parent
PACKAGE = "local.royale.replay.android"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def compile_all(root, folder, args):
    sdk = args.sdk.resolve() / "platforms/android-35/android.jar"
    jdk = args.jdk.resolve() / "bin"
    webkit = folder / "webkit.jar"
    lock = json.loads((root / "scripts/webkit.lock.json").read_text())
    aar = args.webkit.read_bytes()
    assert digest(aar) == lock["aar_sha256"]
    with zipfile.ZipFile(io.BytesIO(aar)) as archive:
        jar = archive.read("classes.jar")
    assert digest(jar) == lock["classes_sha256"]
    webkit.write_bytes(jar)
    vm = ["-XX:ActiveProcessorCount=2", "-Xmx160m", "-XX:-UsePerfData", "-Djava.io.tmpdir="+str(folder)]
    javac = [jdk / "javac", *["-J"+v for v in vm], "-encoding", "UTF-8", "-source", "8", "-target", "8",
             "-proc:none", "-Xlint:-options"]
    java = [jdk / "java", *vm]
    def run(command):
        result = subprocess.run(command, cwd=folder, env=dict(os.environ, TMPDIR=str(folder)),
                                capture_output=True, text=True, timeout=180)
        if result.returncode:
            print((result.stdout + result.stderr).replace(str(folder), "<sandbox>")[:5500])
            raise RuntimeError(str(Path(command[0]).name) + " failed")
        if result.stdout:
            print(result.stdout.strip())
    run([jdk/"javac", *["-J"+v for v in vm], "-version"])
    sources = sorted((root / "app/src").rglob("*.java"))
    classes, stubs, legacy = [folder/n for n in ("classes", "stubs", "legacy")]
    for d in (classes, stubs, legacy):
        d.mkdir()
    run([*javac, "-classpath", str(sdk)+os.pathsep+str(webkit), "-d", classes, *sources])
    print("PASS official Android 35 / Java 8, WebKit 1.9.0 lock,", len(sources), "sources,",
          len(list(classes.rglob("*.class"))), "classes")
    # Compile against both the real SDK and the existing project's compile-only API.
    namespace = runpy.run_path(str(root/"scripts/compile_api.py"))
    stub_sources = []
    for name, code in namespace["API"].items():
        out = folder / "stub-src" / (name.replace(".", "/")+".java")
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text("package "+name.rsplit(".",1)[0]+";\n"+code+"\n")
        stub_sources.append(out)
    run([*javac, "-d", stubs, *stub_sources])
    run([*javac, "-classpath", str(stubs)+os.pathsep+str(webkit), "-d", legacy, *sources])
    print("PASS legacy compile-only declarations,", len(stub_sources), "signatures,",
          len(list(legacy.rglob("*.class"))), "app classes")
    sys.path.insert(0, str(TESTS))
    import host
    host_classes = folder / "host-classes"
    host_classes.mkdir()
    classpath = str(classes)+os.pathsep+str(stubs)
    run([*javac, "-classpath", classpath, "-d", host_classes, *host.write(folder, namespace["API"]),
         TESTS/"FlowCheck.java"])
    run([*java, "-cp", str(host_classes)+os.pathsep+classpath, PACKAGE+".FlowCheck"])
    if args.proofs is None:
        print("SKIP receipt checks (supply --proofs with browser-exported Replay-*.json)")
        return
    proofs = sorted(f for f in args.proofs.glob("Replay-*.json")
                    if re.fullmatch(r"Replay-[0289PYLQGRJCUV]{7,18}\.json", f.name))
    assert proofs and all(not f.is_symlink() and f.is_file() and f.stat().st_size <= 32768 for f in proofs)
    cp = str(classes)+os.pathsep+str(sdk)
    run([*javac, "-classpath", cp, "-d", classes, TESTS/"ProofTest.java"])
    run([*java, "-cp", cp, PACKAGE+".ProofTest", *[f.resolve() for f in proofs]])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Do not disable assertions")
    parser = argparse.ArgumentParser(description=__doc__)
    for flag in ("jdk", "sdk", "webkit", "proofs"):
        parser.add_argument("--" + flag, type=Path, required=flag != "proofs")
    with tempfile.TemporaryDirectory(prefix="movie-check-") as work:
        compile_all(TESTS.parents[1], Path(work), parser.parse_args())

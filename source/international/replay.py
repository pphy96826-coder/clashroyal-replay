"""International MuMu 172612006 replay adapter. Requires Python 3.11+.
The optional host runtime is installed and controlled by its owner. No network,
process injection, Android package changes, website jobs, or protected assets.
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
from collections import Counter
from contextlib import contextmanager
from html.parser import HTMLParser

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent
RELEASE = json.loads((HERE / "release-270104.json").read_bytes())
ANDROID = SOURCE / "android-native/android-adaptation/runtime-source/official-web-replay"
VENDOR = SOURCE / "windows-adaptation/project/vendor"
LIMIT = 8 * 1024**2
TAG = re.compile(r"[A-Z0-9]{5,24}")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def verify_files(root, files):
    for name, digest in files.items():
        path = root / name
        require(not Path(name).is_absolute() and ".." not in Path(name).parts,
                "invalid manifest path")
        require(path.is_file() and sha(path) == digest, "missing or changed file: " + name)


def verify_apks(directory):
    expected = RELEASE["apkSHA256"]
    require({p.name for p in directory.glob("*.apk")} == set(expected), "APK split set mismatch")
    verify_files(directory, expected)
    return len(expected)


def check_release(meta, mode):
    require(meta.get("build") == RELEASE["versionCode"] and meta.get("mode") == mode,
            "binary or image mode mismatch")
    require(meta.get("resourceVersion") == RELEASE["version"] and
            meta.get("resourceFingerprint") == RELEASE["fingerprint"],
            "resource revision mismatch")
    require(meta.get("libraries", {}).get("libg.so") == RELEASE["library"],
            "wrong arm64 library")
    require(meta.get("clientBinaryModified") is False, "requires original client binary")


def version():
    return {key: RELEASE[key] for key in ("package", "apkVersion", "versionCode", "version", "fingerprint")}


class Timeline(HTMLParser):
    """Count the two renderings of player input separately, before normalisation."""
    sides = {"o": "opponent", "t": "team", "red": "opponent", "blue": "team"}

    def __init__(self):
        super().__init__()
        self.arena = Counter()
        self.icons = Counter()
        self.abilities = Counter()
        self.placeholders = Counter()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        arena = "data-x" in values or "data-y" in values
        ability = values.get("data-ability") not in ("", "0", None)
        icon = "data-card" in values and "data-t" in values
        if not (arena or icon or ability or ("data-c" in values and "data-t" in values)):
            return
        keys = [k for k, _ in attrs if k.startswith("data-")]
        require(len(keys) == len(set(keys)), "ambiguous event attributes")
        side = self.sides.get(values.get("data-s"))
        tick = values.get("data-t") or ""
        require(side and re.fullmatch(r"[0-9]{1,8}", tick), "invalid action owner or tick")
        event = (side, int(tick))
        if ability:
            require(re.fullmatch(r"[1-9][0-9]*", values["data-ability"]), "invalid ability")
            self.abilities[event] += 1
        elif arena:
            x, y = values.get("data-x"), values.get("data-y")
            key = (values.get("data-c") or "").strip()
            if x == y == "None" and key == "_invalid":
                self.placeholders[event] += 1
                return
            require(key and key != "_invalid" and x and y and
                    re.fullmatch(r"[0-9]{1,5}", x) and re.fullmatch(r"[0-9]{1,5}", y) and
                    int(x) < 18000 and int(y) < 32000, "missing or invalid card coordinates")
            self.arena[event] += 1
        elif icon:
            self.icons[event] += 1
        else:
            raise ValueError("incomplete arena event")

    def verify(self, actions):
        require(not self.icons or self.icons == self.arena, "timeline and arena do not agree")
        require(self.placeholders <= self.abilities, "missing ability marker")
        expected = {"play_card": self.arena, "activate_ability": self.abilities}
        for kind, events in expected.items():
            actual = Counter((a["source_side"], a["source_tick_20hz"]) for a in actions if a["kind"] == kind)
            require(actual == events, "action skipped or duplicated by parser")
        require(sum(c.total() for c in expected.values()) == len(actions), "unknown action kind")


def verify_overlay(directory, expected):
    require(not directory.is_symlink() and directory.is_dir(), "invalid overlay directory")
    files = set()
    for p in directory.rglob("*"):
        require(not p.is_symlink() and (p.is_file() or p.is_dir()), "unsafe overlay entry")
        if p.is_file():
            files.add(p.relative_to(directory).as_posix())
    require(files == set(expected), "overlay file set mismatch")
    verify_files(directory, expected)


def check_engine(engine):
    """Check the trusted local release before importing its modules or starting a VM."""
    verify_files(engine, RELEASE["engineSHA256"])
    serve = json.loads((engine / "build.json").read_bytes())
    render = json.loads((engine / "render-build.json").read_bytes())
    check_release(serve, "serve")
    check_release(render, "render-start")
    require(serve["sourceSHA256"] == render["sourceSHA256"], "different source revisions")
    verify_files(engine, serve["sourceSHA256"])
    verify_files(engine / "graphics", render["graphics"]["sources"])
    overlay = json.loads((engine / "update-sha256.json").read_bytes())
    require(len(overlay) == RELEASE["files"], "partial update")
    verify_overlay(engine / "private/update", overlay)
    apk_count = verify_apks(engine / "private/apk-input")
    meta = json.loads((engine / "replay-metadata.json").read_bytes())
    classic = {c["data_id"] for c in meta["cards"]}
    require(meta["resourceFingerprint"] == RELEASE["fingerprint"] and
            meta["librarySHA256"] == RELEASE["library"] and meta["adapterExit"] == 0,
            "stale card catalogue")
    require(len(classic) == len(meta["cards"]) == 154 and
            all(c["card"] in classic for c in RELEASE["forms"].values()),
            "incomplete classic catalogue")
    require(len(meta["towers"]) == 4 and all(t["native_initial_state_verified"] for t in meta["towers"]),
            "missing tower opening")
    require(meta["excludedModeCards"] == 84, "special mode separation changed")
    require(serve["imageSHA256"] == RELEASE["engineSHA256"]["private/probe.cpio.gz"] and
            render["imageSHA256"] == RELEASE["engineSHA256"]["private/render-start.cpio.gz"],
            "different simulation or rendering image")
    return dict(version(), verified=True, apkFiles=apk_count, resourceFiles=len(overlay),
                classicCards=len(classic), specialModeCards=meta["excludedModeCards"],
                simulation=serve["imageSHA256"], rendering=render["imageSHA256"])


def read_page(path):
    require(path.is_file() and 0 < path.stat().st_size <= LIMIT, "invalid HTML size")
    with path.open("rb") as f:
        raw = f.read(LIMIT + 1)
    require(0 < len(raw) <= LIMIT, "invalid HTML size")
    return raw


def parse_page(path):
    """Read inert saved HTML using the bundled parsers. No JavaScript is run."""
    raw = read_page(path)
    html = raw.decode("utf-8")
    sys.path.insert(0, str(VENDOR))
    try:
        from native_runner.royaleapi_replay import resolve_native_card, RoyaleAPIReplayError
        from native_runner.tools.royaleapi_hog_il import parse_royaleapi_replay_html
    finally:
        sys.path.pop(0)
    spec = importlib.util.spec_from_file_location("_replay_import", ANDROID / "import_replay.py")
    importer = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(importer)

    def resolve(key, name):
        binding = RELEASE["forms"].get(key) or RELEASE["forms"].get(key+"-ev1") or RELEASE["forms"].get(key+"-hero")
        if binding:
            return binding["card"]
        try:
            return resolve_native_card(key, name).card_id
        except RoyaleAPIReplayError:
            return 26000108 if key == "barbarian-king" else None

    parser = VENDOR / "native_runner/tools/royaleapi_hog_il.py"
    markers = Timeline()
    markers.feed(html)
    markers.close()
    parsed = parse_royaleapi_replay_html(html, preserve_all_events=True)
    doc = importer.convert(parsed, source_path=path, source_bytes=raw, parser_digest=sha(parser),
                           card_ids=importer.card_ids_from_html(html, resolve))
    markers.verify(doc["actions"])
    return importer.attach_elixir_leaked(doc, html)


def summarize(doc, expected_tag=None):
    tag = doc["replay_tag"]
    require(isinstance(tag, str) and TAG.fullmatch(tag) and
            (expected_tag is None or tag == expected_tag), "replay tag mismatch")
    require(len(doc["decks"]) == 2 and {d["source_side"] for d in doc["decks"]} == {"team", "opponent"},
            "expected a 1v1 replay")
    forms = {}
    for side in doc["decks"]:
        cards = side["cards"]
        require(len(cards) == 8 and len({c["base_data_id"] for c in cards}) == 8, "invalid deck")
        for card in cards:
            key = card["source_card_key"]
            require(type(card["base_data_id"]) is int, "unresolved card")
            binding = RELEASE["forms"].get(key)
            if binding:
                form = {"evolution": 1, "hero": 2}.get(card["form"])
                require((card["base_data_id"], form) == (binding["card"], binding["form"]),
                        "new card form mismatch")
                forms[key] = binding["formCard"]
    require(not doc["unresolved_base_card_ids"] and not doc["dropped_actions"] and
            0 < doc["source_action_count"] == doc["retained_action_count"] == len(doc["actions"]),
            "incomplete replay actions")
    return dict(version(), tag=tag, actionCount=len(doc["actions"]), sourceSHA256=doc["source_sha256"],
                detectedForms=forms, terminalVerified=False)


def read_json(path):
    return json.loads(path.read_bytes())


@contextmanager
def host_slot():
    """All local adapter revisions and the browser lab use the same advisory lock."""
    import fcntl
    root = Path.home() / "Library/Caches/royale-replay"
    root.mkdir(parents=True, exist_ok=True, mode=0o700)
    if root.is_symlink() or root.stat().st_uid != os.getuid():
        raise ValueError("invalid capture lock directory")
    fd = os.open(root / "native.lock", os.O_NONBLOCK | os.O_RDWR | os.O_CREAT | os.O_NOFOLLOW, 0o600)
    try:
        info = os.fstat(fd)
        if info.st_uid != os.getuid() or not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
            raise ValueError("invalid capture lock file")
        try:
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError("original recorder busy, wait for the current job") from None
        yield
    finally:
        os.close(fd)


@contextmanager
def local_slot(engine: Path):
    """Serialize original runs. Also respect an already-running host recorder."""
    require(sys.platform == "darwin" and os.uname().machine == "arm64",
            "running this host adapter requires an Apple silicon Mac")
    import fcntl
    with host_slot(), (engine / "build.json").open("rb") as lockfile:
        try:
            fcntl.flock(lockfile, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError("another replay owns this runtime") from None
        lines = subprocess.check_output(["/bin/ps", "-A", "-o", "comm="], text=True).splitlines()
        running = {Path(line.strip()).name for line in lines}
        require(running and not running.intersection({"guest", "render-guest"}),
                "original recorder busy, wait for the current job")
        yield


def check_prepared(directory, source, engine_meta):
    pre = read_json(directory / "preparation.json")
    require(pre.get("status") == "prepared" and pre.get("observed_page_match") is True,
            "source and reconstructed ending differ")
    result = read_json(directory / "result.json")
    selection = pre["selected"]
    require(pre["replay_tag"] == source["tag"] and
            pre["source_sha256"] == source["sourceSHA256"] == sha(directory / "source.html"),
            "HTML changed during preparation")
    fixture = read_json(directory / "fixture.json")
    require(result["build"] == pre["build"] == RELEASE["versionCode"] and
            result["replay_tag"] == source["tag"] and result["source_sha256"] == source["sourceSHA256"] and
            type(result["source_actions"]) is int and type(result["native_commands"]) is int and
            isinstance(fixture["cmd"], list) and
            result["source_actions"] == result["native_commands"] == source["actionCount"] == len(fixture["cmd"]),
            "result does not belong to the prepared replay")
    require(result["native_finished"] is True and
            result["source_comparison"]["observed_end_matches"] is True and
            result["native_roundtrip_identical"] is True and
            selection["native_roundtrip_identical"] is True and
            selection["simulation_image_sha256"] == engine_meta["simulation"] and
            selection["fixture_sha256"] == sha(directory / "fixture.json"),
            "unverified native ending, simulation image or fixture")
    require(type(result["final_tick"]) is int and result["final_tick"] > 0,
            "missing terminal tick")
    return dict(source, terminalVerified=True, historicalExact=False,
                finalTick=result["final_tick"], simulation=engine_meta["simulation"],
                fixtureSHA256=selection["fixture_sha256"])


def check_recording(output, result, final, verified):
    video = Path(result["video"]).resolve(strict=True)
    require(video.is_file() and video.is_relative_to(output.resolve()) and video.stat().st_size > 0 and
            result["build"] == RELEASE["versionCode"] and result["replay_tag"] == final["tag"] and
            result["source_sha256"] == final["sourceSHA256"] and
            result["fixture_sha256"] == final["fixtureSHA256"] and
            result["recording_image_sha256"] == verified["rendering"] and
            result["preparation_sha256"] == sha(output / "preparation/preparation.json") and
            result["recording_receipt_sha256"] == sha(output / "recording/job-receipt.json") and
            result["video_sha256"] == sha(video) and type(result["frames"]) is int and
            type(result["compared_states"]) is int and result["frames"] == final["finalTick"] and
            result["compared_states"] == final["finalTick"] + 1,
            "video, fixture or state count does not match the receipt")
    return dict(final, rendering=verified["rendering"], video=str(video), frames=result["frames"],
                videoSHA256=result["video_sha256"], comparedStates=result["compared_states"])


def run_local(command, engine, page, output, source):
    require(sys.flags.isolated and sys.flags.no_site and __debug__,
            "start with python3 -ISB for an isolated runtime")
    require(not output.exists() and not output.is_symlink() and output.parent.is_dir(),
            "use a new output directory under an existing parent")
    engine = engine.resolve(strict=True)
    require(not output.resolve().is_relative_to(engine), "store runs outside the engine directory")
    recording = command == "record"
    for location in (engine, output.parent):
        require(shutil.disk_usage(location).free >= (3072 if recording else 2350) * 1024**2,
                "insufficient disk space for replay and reserve")
    with local_slot(engine):
        verified = check_engine(engine)
        # Only the owner's trusted, pinned adapter is allowed here. The HTML
        # parser never imports a module or resolves a path from page data.
        sys.path.insert(0, str(engine))
        os.environ["RGL_ANGLE_DIRECTORY"] = str(engine / "private/recording-angle-15917651")
        import prepare_html_replay
        prepare_html_replay.PROJECT = SOURCE
        prepare_html_replay.OFFICIAL = ANDROID
        require(sha(page) == source["sourceSHA256"], "HTML input changed")
        if not recording:
            from prepare_recording import prepare
            prepare(page, output, expected_tag=source["tag"])
            return check_prepared(output, source, verified)
        from replay_pipeline import run
        result = run(page, output, expected_tag=source["tag"])
        require(result["status"] == "complete" and result["observed_page_match"] is True,
                "recording incomplete, inspect pipeline.json")
        final = check_prepared(output / "preparation", source, verified)
        return check_recording(output, result, final, verified)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("version")
    commands.add_parser("check-apks").add_argument("--directory", type=Path, required=True)
    for command in ("inspect", "export", "check", "prepare", "record"):
        sub = commands.add_parser(command)
        if command not in ("inspect", "export"):
            sub.add_argument("--engine", type=Path, required=True)
        if command != "check":
            sub.add_argument("--html", type=Path, required=True)
            sub.add_argument("--tag", help="expected replay ID, checked before simulation")
        if command in ("prepare", "record", "export"):
            sub.add_argument("--output", type=Path, required=True, help="new JSON file for export, otherwise a new output directory")
    args = parser.parse_args(argv)
    os.umask(0o077)
    if args.command == "version":
        return version()
    if args.command == "check-apks":
        return dict(version(), apkFiles=verify_apks(args.directory))
    if args.command == "check":
        return check_engine(args.engine)
    doc = parse_page(args.html)
    source = summarize(doc, args.tag)
    if args.command == "export":
        # Store the input facts only. The player's account and local path are unnecessary.
        doc.pop("source_html", None)
        for deck in doc["decks"]:
            deck.pop("source_player", None)
        data = json.dumps(dict(release=source, document=doc), ensure_ascii=False, allow_nan=False)
        with args.output.open("x", encoding="utf-8") as file:
            file.write(data + "\n")
        return dict(source, exportSHA256=sha(args.output))
    if args.command == "inspect":
        return source
    return run_local(args.command, args.engine, args.html.resolve(), args.output.absolute(), source)


if __name__ == "__main__":
    try:
        print(json.dumps(main(), ensure_ascii=False, sort_keys=True))
    except (OSError, ValueError, KeyError, TypeError, RuntimeError, ImportError,
            AssertionError, subprocess.SubprocessError, IndexError) as exc:
        print(json.dumps(dict(error=type(exc).__name__, message=str(exc)[:240]),
                         ensure_ascii=False), file=sys.stderr)
        sys.exit(1)

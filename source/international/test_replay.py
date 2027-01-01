"""Portable release checks. No game, network, credentials or capture required."""
from copy import deepcopy
import hashlib
import importlib.util
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

spec = importlib.util.spec_from_file_location("international", Path(__file__).with_name("replay.py"))
replay = importlib.util.module_from_spec(spec)
spec.loader.exec_module(replay)


def test_data():
    def deck(side, key, name, value):
        cards = [dict(base_data_id=26000000+j, form="basic", source_card_key=str(j)) for j in range(7)]
        cards.append(dict(base_data_id=value, source_card_key=key, form=name))
        return dict(source_side=side, cards=cards)
    return dict(replay_tag="08ABC1234", source_action_count=1, retained_action_count=1, actions=[{}],
                source_sha256="a"*64, unresolved_base_card_ids=[], dropped_actions=0,
                decks=[deck("team", "zappies-hero", "hero", 26000052),
                       deck("opponent", "sparky-ev1", "evolution", 26000033)])


class TestRelease(unittest.TestCase):
    def test_package_and_content_are_independent(self):
        pins = replay.RELEASE
        self.assertEqual(len(pins["apkSHA256"]), 21)
        self.assertEqual(pins["apkVersion"], "17.456.261206")
        self.assertEqual(pins["version"], "17.456.270104")
        for files in (pins["apkSHA256"], pins["engineSHA256"]):
            for name, value in files.items():
                self.assertFalse(Path(name).is_absolute())
                self.assertNotIn("..", Path(name).parts)
                self.assertRegex(value, "^[0-9a-f]{64}$")
        meta = dict(build=172612006, resourceVersion=pins["version"], mode="serve",
                    resourceFingerprint=pins["fingerprint"], libraries={"libg.so": pins["library"]},
                    clientBinaryModified=False)
        replay.check_release(meta, "serve")
        for key, value in (("resourceVersion", "17.456.261213"), ("build", 1),
                           ("resourceFingerprint", ""), ("libraries", {}), ("mode", "render-start"),
                           ("clientBinaryModified", True)):
            with self.subTest(key=key), self.assertRaises(ValueError):
                replay.check_release(dict(meta, **{key:value}), "serve")

    def test_html_is_bounded_and_inert(self):
        with TemporaryDirectory() as td:
            page = Path(td) / "test.html"
            page.write_bytes(b"")
            with self.assertRaises(ValueError):
                replay.read_page(page)
            with page.open("wb") as f:
                f.truncate(replay.LIMIT + 1)
            with self.assertRaises(ValueError):
                replay.read_page(page)
            page.write_text("<script>throw new Error()</script>Verify you are human")
            with self.assertRaises((ValueError, RuntimeError)):
                replay.parse_page(page)

    def test_wrong_files_fail(self):
        with TemporaryDirectory() as td:
            directory = Path(td)
            digest = hashlib.sha256(b"test").hexdigest()
            with self.assertRaises(ValueError):
                replay.verify_apks(directory)
            file = directory / "base.apk"
            file.write_bytes(b"test")
            replay.verify_files(directory, {"base.apk":digest})
            file.write_bytes(b"Test")
            for name in ("base.apk", "missing.apk", "../base.apk"):
                with self.subTest(name=name), self.assertRaises(ValueError):
                    replay.verify_files(directory, {name:digest})

    def test_forms_and_partial_import(self):
        doc = test_data()
        meta = replay.summarize(doc, "08ABC1234")
        self.assertEqual(meta["detectedForms"], {"sparky-ev1":13000033, "zappies-hero":203000052})
        self.assertIs(meta["terminalVerified"], False)
        bad = deepcopy(doc)
        bad["decks"][0]["cards"][-1]["form"] = "basic"
        duplicate = deepcopy(doc)
        cards = duplicate["decks"][0]["cards"]
        cards[1] = cards[0]
        for changed in (bad, duplicate, dict(doc, replay_tag="xxxxx"), dict(doc, decks=doc["decks"][:1]),
                        dict(doc, dropped_actions=1), dict(doc, source_action_count=2),
                        dict(doc, unresolved_base_card_ids=[1])):
            with self.assertRaises(ValueError):
                replay.summarize(changed)
        with self.assertRaises(ValueError):
            replay.summarize(doc, "00DIFFERENT")

    def test_overlay_rejects_unlisted_or_linked_files(self):
        with TemporaryDirectory() as td:
            path = Path(td)
            a = path / "a"
            a.write_bytes(b"fixture")
            expected = {"a": replay.sha(a)}
            replay.verify_overlay(path, expected)
            other = path / "other"
            other.write_bytes(b"")
            with self.assertRaises(ValueError):
                replay.verify_overlay(path, expected)
            other.unlink()
            try:
                other.symlink_to(a)
            except OSError:
                self.skipTest("symbolic links unavailable")
            with self.assertRaises(ValueError):
                replay.verify_overlay(path, {**expected, "other":expected["a"]})

    def test_action_markers_match_without_double_counting(self):
        icon = '<img data-card="a" data-s="blue" data-ability="0" data-t="11">'
        arena = '<i data-c="a" data-s="t" data-t="11" data-x="300" data-y="123"></i>'
        ability = '<img data-card="b" data-s="red" data-ability="1" data-t="20">'
        empty = '<i data-c="_invalid" data-s="o" data-t="20" data-x="None" data-y="None"></i>'
        actions = [dict(source_side="team", source_tick_20hz=11, kind="play_card"),
                   dict(source_side="opponent", source_tick_20hz=20, kind="activate_ability")]

        def verify(text):
            t = replay.Timeline()
            t.feed(text)
            t.close()
            t.verify(actions)

        baseline = icon + arena + ability + empty
        verify(baseline)
        verify(arena + ability)
        for html in (icon + ability, arena + empty, arena + arena + ability,
                     baseline.replace("300", "18000"), baseline.replace("300", ""),
                     baseline.replace("123", "None"), baseline.replace('data-t="20"', 'data-t="bad"'),
                     baseline.replace('data-x="300"', 'data-x="300" data-x="400"'),
                     baseline.replace('data-s="blue"', 'data-s="red"')):
            with self.subTest(text=html), self.assertRaises(ValueError):
                verify(html)

    def test_media_needs_tick_zero_and_complete_terminal(self):
        with TemporaryDirectory() as td:
            out = Path(td)
            movie = out / "unit"
            movie.write_bytes(b"test receipt only")
            for name in ("preparation/preparation.json", "recording/job-receipt.json"):
                path = out / name
                path.parent.mkdir()
                path.write_bytes(b"{}")
            receipt = replay.sha(path)
            final = dict(tag="08ABC234", finalTick=40, sourceSHA256="src", fixtureSHA256="fixture")
            result = dict(video=str(movie), video_sha256=replay.sha(movie), build=172612006,
                          preparation_sha256=receipt, recording_receipt_sha256=receipt,
                          recording_image_sha256="image", source_sha256="src", fixture_sha256="fixture",
                          replay_tag=final["tag"], frames=40, compared_states=41)
            meta = {"rendering":"image"}
            self.assertEqual(replay.check_recording(out, result, final, meta)["frames"], 40)
            for changed in ({"frames":39}, {"frames":41}, {"compared_states":40}, {"compared_states":42},
                            {"source_sha256":"other"}, {"preparation_sha256":"other"}, {"video_sha256":"other"},
                            {"recording_image_sha256":"other"}, {"replay_tag":"000ABC234"}):
                with self.subTest(changed=changed), self.assertRaises(ValueError):
                    replay.check_recording(out, dict(result, **changed), final, meta)

    @unittest.skipUnless(__import__("sys").platform == "darwin", "macOS host only")
    def test_host_lock_exclusive_and_released(self):
        from unittest.mock import patch
        with TemporaryDirectory() as td, patch.object(replay.Path, "home", return_value=Path(td)):
            with replay.host_slot():
                with self.assertRaisesRegex(ValueError, "busy"), replay.host_slot():
                    self.fail("overlapping capture")
            with replay.host_slot():
                pass

    def test_terminal_and_digest_guards(self):
        with TemporaryDirectory() as td:
            out = Path(td)
            page = out / "source.html"
            page.write_text("synthetic")
            (out / "fixture.json").write_text('{"cmd":[{}]}')
            source = replay.summarize(test_data())
            source["sourceSHA256"] = replay.sha(page)
            receipt = dict(build=172612006, status="prepared", observed_page_match=True, source_sha256=source["sourceSHA256"],
                           replay_tag=source["tag"], selected=dict(native_roundtrip_identical=True,
                           simulation_image_sha256="simulation", fixture_sha256=replay.sha(out / "fixture.json")))
            (out / "preparation.json").write_text(json.dumps(receipt))
            final = dict(build=172612006, replay_tag=source["tag"], source_sha256=source["sourceSHA256"],
                         source_actions=1, native_commands=1, final_tick=42, native_finished=True, native_roundtrip_identical=True,
                         source_comparison=dict(observed_end_matches=True))
            args = (out, source, {"simulation":"simulation"})
            for bad in (dict(final, replay_tag="00BADTAG"), dict(final, build=1),
                        dict(final, source_sha256="other"), dict(final, native_commands=0),
                        dict(final, source_actions=2), dict(final, native_finished=False), dict(final, native_roundtrip_identical=False),
                        dict(final, final_tick=0), dict(final, source_comparison=dict(observed_end_matches=False))):
                (out / "result.json").write_text(json.dumps(bad))
                with self.assertRaises(ValueError):
                    replay.check_prepared(*args)
            (out / "result.json").write_text(json.dumps(final))
            result = replay.check_prepared(*args)
            self.assertIs(result["terminalVerified"], True)
            self.assertIs(result["historicalExact"], False)
            page.write_text("changed")
            with self.assertRaises(ValueError):
                replay.check_prepared(*args)


if __name__ == "__main__":
    unittest.main()

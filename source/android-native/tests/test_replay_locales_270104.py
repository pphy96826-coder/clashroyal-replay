"""Synthetic locale checks for both packaged replay importers."""
from pathlib import Path
import runpy
import unittest

ROOT = Path(__file__).resolve().parents[1]
IMPORTER = "official-web-replay/import_replay.py"
LABEL = '<div class="win_loss item"><div class="blue ribbon">Victoria</div></div>'
CROWN = '<img class="battle_crown">'
SCORE = f'<div class="result_header">{CROWN} 2 - 1 {CROWN}</div>'


class ReplayLocales(unittest.TestCase):
    def test_leaks_require_one_value_per_player(self):
        first = '<span>Elixir perdido</span> 0.25 <div class="hp-popup"></div>'
        second = first.replace("0.25", "0")
        for base in (ROOT, ROOT / "android-adaptation/runtime-source"):
            with self.subTest(path=str(base.relative_to(ROOT))):
                module = runpy.run_path(str(base / IMPORTER))
                parse = module["elixir_leaked_from_html"]
                for label in ("Elixir perdido", "Elixir Leaked"):
                    page = (first + second).replace("Elixir perdido", label)
                    self.assertEqual(parse(page), {"team": 0.25, "opponent": 0.0})
                self.assertIsNone(parse(first))
                self.assertIsNone(parse(first + second.replace("Elixir perdido", "Other")))
                self.assertIsNone(parse("<span>Elixir perdido</span> 3 " + first + second))

    def test_unique_matching_crowns(self):
        for base in (ROOT, ROOT / "android-adaptation/runtime-source"):
            with self.subTest(path=str(base.relative_to(ROOT))):
                module = runpy.run_path(str(base / IMPORTER))
                parse = module["localized_result"]
                for label, score, expected in (("Victoria", "3 - 0", "win"),
                                               ("Derrota", "0 - 1", "loss"),
                                               ("Empate", "1 - 1", "draw")):
                    page = LABEL.replace("Victoria", label) + SCORE.replace("2 - 1", score)
                    self.assertEqual(parse(page), expected)
                for page in (LABEL, SCORE, LABEL * 2 + SCORE, LABEL + SCORE * 2,
                             LABEL + SCORE.replace("2 - 1", "1 - 2"),
                             LABEL + SCORE.replace("2 - 1", "4 - 1")):
                    self.assertEqual(parse(page), "unknown", page)

    def test_conversion_only_fills_unknown(self):
        for base in (ROOT, ROOT / "android-adaptation/runtime-source"):
            with self.subTest(path=str(base.relative_to(ROOT))):
                module = runpy.run_path(str(base / IMPORTER))
                deck = [dict(card_key=k, level=11) for k in list(module["BASE_IDS"])[:8]]
                payload = dict(
                    source=dict(source_data_i=0, dropped_pre_policy_event_count=0, replay_tag="test"),
                    battle={side: dict(players=[dict(deck=deck)]) for side in ("team", "opponent")},
                    events=[dict(kind="activate_ability", side="team", replay_tick_20hz=1,
                                 source_fields=dict(data_t=1, data_i=0))],
                )
                for outcome, expected in (("unknown", "win"), ("loss", "loss")):
                    payload["replay"] = dict(outcome=outcome, duration=dict(timeline_seconds=1))
                    doc = module["convert"](payload, source_path="synthetic.html",
                                            source_bytes=(LABEL + SCORE).encode(), parser_digest="test")
                    self.assertEqual(doc["source_result"], expected)


if __name__ == "__main__":
    unittest.main()

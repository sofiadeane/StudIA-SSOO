import hashlib
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class CurriculumMapTests(unittest.TestCase):
    def run_builder(self):
        subprocess.run([sys.executable, "scripts/build_curriculum_map.py"], cwd=ROOT, check=True)

    def test_nine_program_units_and_required_topics(self):
        self.run_builder()
        data = json.loads((ROOT / "knowledge-base/taxonomy/topic-taxonomy.json").read_text())
        self.assertEqual(len(data["units"]), 9)
        self.assertTrue(all(u["topics"] for u in data["units"]))
        names = " ".join(u["name"] for u in data["units"])
        self.assertIn("Protección y Seguridad", names)
        self.assertIn("Fundamentos de virtualización", names)

    def test_separate_priority_dimensions_and_pending_gaps(self):
        self.run_builder()
        lines = (ROOT / "audits/priority-matrix.csv").read_text().splitlines()
        self.assertIn("historical_recurrence", lines[0])
        self.assertIn("recent_recurrence_2024_2026", lines[0])
        missing = (ROOT / "audits/missing-or-uncertain-content.md").read_text()
        self.assertIn("programa", missing.lower())

    def test_idempotence_and_input_hashes(self):
        self.run_builder()
        target = ROOT / "knowledge-base/taxonomy/topic-taxonomy.json"
        before = target.read_bytes()
        self.run_builder()
        self.assertEqual(before, target.read_bytes())
        data = json.loads(before)
        for path, digest in data["input_hashes"].items():
            self.assertEqual(hashlib.sha256((ROOT / path).read_bytes()).hexdigest(), digest)

    def test_program_sources_are_unchanged(self):
        before = hashlib.sha256((ROOT / "sources/shared/programa/programa sintetico y analitico.pdf").read_bytes()).hexdigest()
        self.run_builder()
        after = hashlib.sha256((ROOT / "sources/shared/programa/programa sintetico y analitico.pdf").read_bytes()).hexdigest()
        self.assertEqual(before, after)


if __name__ == "__main__":
    unittest.main()

import hashlib
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class NotebookLMValidationTests(unittest.TestCase):
    def test_validation_outputs_and_traceability(self):
        subprocess.run([sys.executable, "scripts/validate_notebooklm.py"], cwd=ROOT, check=True)
        index = json.loads((ROOT / "knowledge-base/normalized/notebooklm-evidence-index.json").read_text())
        self.assertEqual(len(index["reports"]), 3)
        self.assertGreater(index["counts"]["verified_primary"], 0)
        self.assertGreater(index["counts"]["pending_review"], 0)
        for evidence in index["evidence"]:
            if evidence["classification"] == "verified_primary":
                self.assertTrue(evidence["source_id"])
                self.assertIn(evidence["locator"]["kind"], {"page", "timestamp"})


    def test_report_hash_matches_index(self):
        index = json.loads((ROOT / "knowledge-base/normalized/notebooklm-evidence-index.json").read_text())
        for item in index["reports"]:
            digest = hashlib.sha256((ROOT / item["path"]).read_bytes()).hexdigest()
            self.assertEqual(digest, item["sha256"])


    def test_second_run_is_stable(self):
        target = ROOT / "knowledge-base/normalized/notebooklm-evidence-index.json"
        before = target.read_bytes()
        subprocess.run([sys.executable, "scripts/validate_notebooklm.py"], cwd=ROOT, check=True)
        self.assertEqual(target.read_bytes(), before)


if __name__ == "__main__":
    unittest.main()

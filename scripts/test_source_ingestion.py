import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).parent))
import source_ingestion as ingestion


class SourceIngestionTests(unittest.TestCase):
    def test_source_id_is_stable(self):
        self.assertEqual(ingestion.source_id("sources/shared/a.pdf", "shared"), ingestion.source_id("sources/shared/a.pdf", "shared"))
        self.assertNotEqual(ingestion.source_id("sources/shared/a.pdf", "shared"), ingestion.source_id("sources/shared/b.pdf", "shared"))

    def test_hash_is_sha256(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "x.txt"
            path.write_bytes(b"abc")
            self.assertEqual(ingestion.sha256(path), hashlib.sha256(b"abc").hexdigest())

    def test_vtt_preserves_timestamps_and_text(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "x.vtt"
            path.write_text("WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nHola\n", encoding="utf-8")
            cues, errors, visual = ingestion.extract_vtt_srt(path)
            self.assertEqual(cues[0]["start"], "00:00:01.000")
            self.assertEqual(cues[0]["text"], "Hola")
            self.assertEqual(errors, [])
            self.assertEqual(visual, [])

    def test_pdf_without_optional_extractor_is_explicitly_partial_or_complete(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "x.pdf"
            path.write_bytes(b"not a real pdf")
            pages, errors, visual = ingestion.extract_pdf(path)
            self.assertIsInstance(pages, list)
            self.assertTrue(errors or visual)

    def test_office_localizer(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "x.docx"
            with ingestion.zipfile.ZipFile(path, "w") as archive:
                archive.writestr("word/document.xml", '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Sección</w:t></w:r></w:p></w:body></w:document>')
            blocks, errors, _ = ingestion.extract_office(path)
            self.assertEqual(blocks[0]["section_number"], 1)
            self.assertEqual(blocks[0]["text"], "Sección")
            self.assertEqual(errors, [])

    def test_pipeline_is_idempotent_and_does_not_change_source(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "sources/shared/demo.vtt"
            source.parent.mkdir(parents=True)
            source.write_text("WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nDemo\n", encoding="utf-8")
            manifest_path = root / "knowledge-base/extracted/source-manifest.json"
            extracted = root / "knowledge-base/extracted/sources"
            inventory = root / "audits/source-inventory.csv"
            report = root / "audits/source-extraction-report.md"
            roots = (ingestion.RootSpec(root / "sources/shared", "shared"),)
            original = source.read_bytes()
            with patch.object(ingestion, "ROOT", root), patch.object(ingestion, "ROOTS", roots), patch.object(ingestion, "MANIFEST", manifest_path), patch.object(ingestion, "EXTRACTED", extracted), patch.object(ingestion, "INVENTORY", inventory), patch.object(ingestion, "REPORT", report):
                first, first_records = ingestion.process()
                ingestion.write_outputs(first, first_records)
                second, second_records = ingestion.process()
                ingestion.write_outputs(second, second_records)
            self.assertEqual(first_records[0]["source_id"], second_records[0]["source_id"])
            self.assertEqual(first_records[0]["artifacts"], second_records[0]["artifacts"])
            self.assertEqual(second_records[0]["change_status"], "unchanged")
            self.assertEqual(source.read_bytes(), original)


if __name__ == "__main__":
    unittest.main()

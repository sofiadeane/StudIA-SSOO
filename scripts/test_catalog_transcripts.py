import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from catalog_transcripts import candidate_topics, keyword_topics, parse_vtt


class TranscriptCatalogTests(unittest.TestCase):
    def test_parse_vtt_preserves_localizer(self):
        import tempfile
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "demo.vtt"
            path.write_text("WEBVTT\n\n00:00:01.000 --> 00:00:02.500\ntexto fiel\n", encoding="utf-8")
            self.assertEqual(parse_vtt(path), [{"start": "00:00:01.000", "end": "00:00:02.500", "text": "texto fiel"}])

    def test_title_candidates_are_explicitly_lexical(self):
        self.assertEqual(candidate_topics("Clase 4 - Hilos y Arquitectura de Kernels"), ["arquitectura", "hilos", "kernels"])

    def test_keyword_topics_do_not_match_short_terms_inside_other_words(self):
        self.assertEqual(keyword_topics("Introducción", "la situación fue compleja"), [])
        self.assertIn("entrada_salida", keyword_topics("E/S", "vemos el driver del disco"))


if __name__ == "__main__":
    unittest.main()

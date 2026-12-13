import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from exam_bank import parse_date, split_questions, topics_for


class ExamBankTests(unittest.TestCase):
    def test_date_status_keeps_ambiguous_name(self):
        self.assertEqual(parse_date("Final 2017-19-12.pdf")[1], "ambiguous")
        self.assertEqual(parse_date("Final 2018-06-07 .pdf")[0], "2018-06-07")

    def test_question_split_preserves_page_text(self):
        chunks = split_questions("1) Primera consigna\ntexto\n\n2. Segunda consigna")
        self.assertEqual([number for number, _ in chunks], [1, 2])
        self.assertIn("Primera consigna", chunks[0][1])

    def test_topic_matches_are_preliminary_keywords(self):
        self.assertIn("deadlock", topics_for("Se analiza deadlock y semáforo"))


if __name__ == "__main__":
    unittest.main()

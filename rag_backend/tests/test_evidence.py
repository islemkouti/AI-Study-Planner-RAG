import unittest
from unittest.mock import patch

from app.generation import answer_question, Selection, GenerationError, GeneratedAnswer
from app.retrieval import SearchHit


class EvidenceTests(unittest.TestCase):
    def test_version_families(self):
        from app.analysis import different_versions
        self.assertTrue(different_versions("PlanV2", "PlanV3"))
        self.assertFalse(different_versions("PlanV2", "CarteV3"))
        self.assertFalse(different_versions("PlanV2 et PlanV3", "PlanV3"))

    def test_unrelated_topic(self):
        r = self.run_selection("Quelle montagne domine Zurich ?", ["S1.2"])
        self.assertEqual(r.status, "insufficient_evidence")

    hit = SearchHit(id="p1", page=1, text="La piscine ouvre à 9 h. Le badge bleu est obligatoire.",
                    document_id="f", document="demo.txt", score=1)

    def run_selection(self, question, selected, status="answered"):
        with patch("app.generation.generate_json", return_value=Selection(status=status, selected=selected)):
            return answer_question(question, [self.hit])

    def test_wrong_premise(self):
        r = self.run_selection("La piscine ouvre à 16 h ?", ["S1.1", "S1.2"])
        self.assertEqual(r.answer, "La piscine ouvre à 9 h. [1]")
        self.assertEqual(r.citations[0].quote, "La piscine ouvre à 9 h.")

    def test_price_unknown(self):
        r = self.run_selection("Quel est le tarif de la piscine ?", ["S1.1"])
        self.assertIn("prix", r.reason)
        self.assertFalse(r.citations)

    def test_conflicting_sources(self):
        other = self.hit.model_copy(update={"text": "La piscine ouvre à 10 h."})
        with patch("app.generation.generate_json", return_value=Selection(status="answered", selected=["S1.1"])):
            r = answer_question("À quelle heure ouvre la piscine ?", [self.hit, other])
        self.assertIn("concurrentes", r.reason)

    def test_ambiguous(self):
        r = self.run_selection("Et pour la piscine, c’est quoi exactement ?", ["S1.2"])
        self.assertEqual(r.status, "clarify")
        self.assertFalse(r.citations)

    def test_model_clarification(self):
        self.assertEqual(self.run_selection("Which one?", [], "clarify").status, "clarify")

    def test_bad_source(self):
        with self.assertRaises(GenerationError):
            self.run_selection("Quel badge ?", ["S3.2"])

    def test_deduplicate(self):
        r = self.run_selection("Quel badge ?", ["S1.2", "S1.2"])
        self.assertEqual(len(r.citations), 1)

    def test_wrong_number_or_quote(self):
        for assertion in ["La piscine ouvre à 19 h.", "Un billet est obligatoire."]:
            fake = GeneratedAnswer(status="answered", claims=[
                dict(source="S1", quote="La piscine ouvre à 9 h.", statement=assertion)])
            with patch("app.generation.generate_answer", return_value=fake):
                self.assertEqual(answer_question("Ouverture ?", [self.hit]).status, "insufficient_evidence")

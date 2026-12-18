import os
import unittest
from unittest.mock import patch

import pymupdf
from httpx import ASGITransport, AsyncClient

from app.generation import GeneratedAnswer, GenerationError
from app.main import app, get_store
from app.retrieval import SearchHit, VectorStore


class GenerationTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.store = VectorStore()
        app.dependency_overrides[get_store] = lambda: self.store
        self.addCleanup(app.dependency_overrides.pop, get_store)
        self.client = AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver")
        self.addAsyncCleanup(self.client.aclose)
        self.hit = SearchHit(id="p2-1", page=2, text="Le protocole DHCP utilise UDP.",
                             document="Cours_Reseaux.pdf", document_id="doc-1", score=0.9)

    async def ask(self, question):
        with patch.object(self.store, "search", return_value=[self.hit]):
            return await self.client.post("/api/rag/ask", json={"question": question})

    async def test_answer_cites_server_metadata(self):
        result = GeneratedAnswer(status="answered", claims=[
            {"statement": "DHCP utilise UDP.", "source": "S1", "quote": self.hit.text},
        ])
        with patch("app.generation.generate_answer", return_value=result):
            response = await self.ask("Quel protocole DHCP utilise-t-il ?")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["answer"], "DHCP utilise UDP. [1]")
        self.assertEqual(response.json()["citations"], [{
            "source": "1", "document": "Cours_Reseaux.pdf", "document_id": "doc-1",
            "passage_id": "p2-1", "page": 2, "quote": self.hit.text,
        }])

    async def test_invented_identifiers_or_quotes_are_rejected(self):
        for source, quote in [("S99", self.hit.text), ("S1", "DHCP utilise TCP.")]:
            result = GeneratedAnswer(status="answered", claims=[
                {"statement": "Une affirmation.", "source": source, "quote": quote},
            ])
            with patch("app.generation.generate_answer", return_value=result):
                response = await self.ask("Quel protocole DHCP utilise-t-il ?")
            self.assertEqual(response.json()["status"], "insufficient_evidence")
            self.assertEqual(response.json()["citations"], [])

    async def test_empty_index_does_not_call_provider(self):
        with patch("app.generation.generate_answer") as generator:
            response = await self.client.post("/api/rag/ask", json={"question": "DHCP ?"})
        generator.assert_not_called()
        self.assertEqual(response.json()["status"], "insufficient_evidence")

    async def test_provider_error_is_reported(self):
        with patch("app.generation.generate_answer", side_effect=GenerationError(429, "Quota atteint")):
            response = await self.ask("DHCP ?")
        self.assertEqual(response.status_code, 429)
        self.assertEqual(response.json()["detail"], "Quota atteint")

    @unittest.skipUnless((os.environ.get("STUDYVERIFY_TEST_LLM") or os.environ.get("STUDYVERIFY_TEST_GEMINI")) == "1", "appel au fournisseur facultatif")
    async def test_live_generation_with_synthetic_excerpt(self):
        with pymupdf.open() as pdf:
            pdf.new_page()
            pdf.new_page().insert_text((72, 72), self.hit.text)
            upload = await self.client.post("/api/rag/upload", files={
                "file": (self.hit.document, pdf.tobytes(), "application/pdf"),
            })
        self.assertEqual(upload.status_code, 200, upload.text)
        answer = await self.client.post("/api/rag/ask", json={
            "question": "Quel protocole de transport DHCP utilise-t-il ?",
        })
        self.assertEqual(answer.status_code, 200, answer.text)
        self.assertIn("UDP", answer.json()["answer"])
        self.assertEqual(answer.json()["citations"][0]["page"], 2)
        missing = await self.client.post("/api/rag/ask", json={
            "question": "Quelle est la capitale de la Tunisie ?",
        })
        self.assertEqual(missing.status_code, 200, missing.text)
        self.assertEqual(missing.json()["status"], "insufficient_evidence")

import os
import unittest
from unittest.mock import patch

import numpy as np
import pymupdf
from httpx import ASGITransport, AsyncClient

from app.main import app, get_store
from app.retrieval import VectorStore


class RetrievalTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.store = VectorStore()
        app.dependency_overrides[get_store] = lambda: self.store
        self.addCleanup(app.dependency_overrides.pop, get_store)
        self.client = AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver")
        self.addAsyncCleanup(self.client.aclose)

    async def import_pdf(self, name, phrase):
        with pymupdf.open() as document:
            document.new_page().insert_text((72, 72), "Introduction")
            document.new_page().insert_text((72, 72), phrase)
            response = await self.client.post("/api/rag/upload", files={
                "file": (name, document.tobytes(), "application/pdf"),
            })
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()["document_id"]

    async def assert_search_finds_dhcp(self):
        networks_id = await self.import_pdf("Cours_Reseaux.pdf", "Le protocole DHCP utilise UDP.")
        await self.import_pdf("Cours_Maths.pdf", "La derivee de f(x) = x^2 est 2x.")
        response = await self.client.post("/api/rag/search", json={
            "question": "Quel protocole de transport DHCP utilise-t-il ?",
            "top_k": 1,
        })
        self.assertEqual(response.status_code, 200, response.text)
        hits = response.json()
        self.assertEqual(len(hits), 1)
        self.assertEqual(hits[0]["document_id"], networks_id)
        self.assertEqual(hits[0]["document"], "Cours_Reseaux.pdf")
        self.assertEqual(hits[0]["page"], 2)
        self.assertEqual(hits[0]["text"], "Le protocole DHCP utilise UDP.")

    async def test_faiss_keeps_passages_aligned_with_sources(self):
        def encode(texts):
            return np.array([[1, 0] if "DHCP" in text else [0, 1] for text in texts], dtype=np.float32)

        with patch.object(self.store, "_encode", side_effect=encode):
            await self.assert_search_finds_dhcp()

    @unittest.skipUnless(os.environ.get("STUDYVERIFY_TEST_MODEL") == "1", "modèle réel facultatif")
    async def test_real_embedding_model(self):
        await self.import_pdf("Cours_Reseaux.pdf",
                              "Le protocole DHCP utilise UDP. Il attribue automatiquement les adresses IP.")
        await self.import_pdf("Cours_Maths.pdf", "La derivee de f(x) = x^2 est 2x.")
        for question in ("Quel protocole de transport DHCP utilise-t-il ?",
                         "Quel transport est employé pour la configuration automatique des adresses IP ?"):
            for mode in ("vector", "hybrid"):
                with self.subTest(question=question, mode=mode):
                    response = await self.client.post("/api/rag/search", json={
                        "question": question, "top_k": 1, "mode": mode,
                    })
                    self.assertEqual(response.status_code, 200, response.text)
                    hit, = response.json()
                    self.assertEqual((hit["document"], hit["page"]), ("Cours_Reseaux.pdf", 2))
                    self.assertIn("Le protocole DHCP utilise UDP.", hit["text"])
                    print(f"{mode} | {question} | {hit['document']} p. {hit['page']}")

    async def test_bm25_can_promote_exact_term_in_hybrid_mode(self):
        def encode(texts):
            return np.array([[0, 1] if text == "DHCP utilise UDP." else [1, 0]
                             for text in texts], dtype=np.float32)

        with patch.object(self.store, "_encode", side_effect=encode):
            await self.import_pdf("Reseaux.pdf", "DHCP utilise UDP.")
            await self.import_pdf("Maths.pdf", "Dérivée.")
            payload = {"question": "dhcp", "top_k": 1}
            vector = await self.client.post("/api/rag/search", json=payload)
            hybrid = await self.client.post("/api/rag/search", json={**payload, "mode": "hybrid"})
        self.assertNotEqual(vector.json()[0]["text"], "DHCP utilise UDP.")
        self.assertEqual(hybrid.json()[0]["text"], "DHCP utilise UDP.")

    async def test_empty_index_and_invalid_queries(self):
        response = await self.client.post("/api/rag/search", json={"question": "DHCP"})
        self.assertEqual(response.json(), [])
        for payload in [{"question": " "}, {"question": "DHCP", "top_k": 21},
                        {"question": "DHCP", "mode": "unknown"}]:
            response = await self.client.post("/api/rag/search", json=payload)
            self.assertEqual(response.status_code, 422)

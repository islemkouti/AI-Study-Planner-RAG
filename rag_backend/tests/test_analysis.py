import os
import unittest
from unittest.mock import patch

import numpy as np
from httpx import ASGITransport, AsyncClient

from app.analysis import Comparison, GeneratedAnalysis
from app.ingestion import ExtractedPDF, Passage
from app.main import app, get_store
from app.retrieval import VectorStore


class AnalysisTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.store = VectorStore()
        app.dependency_overrides[get_store] = lambda: self.store
        self.addCleanup(app.dependency_overrides.pop, get_store)
        self.client = AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver")
        self.addAsyncCleanup(self.client.aclose)

    def add_pair(self, left, right):
        with patch.object(self.store, "_encode", side_effect=lambda texts: np.ones((len(texts), 1), dtype=np.float32)):
            for document, page, text in [("Cours.pdf", 12, left), ("Fiche.pdf", 3, right)]:
                self.store.add(ExtractedPDF(document=document, page_count=page, pages_without_text=[],
                                            passages=[Passage(id=f"p{page}-1", page=page, text=text)]))

    async def test_rejects_unverifiable_quotes(self):
        self.add_pair("DHCP utilise UDP.", "DHCP utilise TCP.")
        result = GeneratedAnalysis(comparisons=[Comparison(
            pair_id=1, topic="DHCP", category="contradiction", explanation="Protocoles distincts.",
            left_quote="DHCP utilise UDP.", right_quote="Citation ajoutée.",
        )])
        with patch("app.analysis.generate_json", return_value=result):
            response = await self.client.post("/api/rag/analyze")
        self.assertEqual(response.json()["findings"][0]["category"], "insufficient_evidence")
        self.assertEqual(response.json()["findings"][0]["citations"], [])

    async def test_empty_store_does_not_call_provider(self):
        with patch("app.analysis.generate_json") as generate:
            response = await self.client.post("/api/rag/analyze")
        self.assertEqual(response.json(), {"document_count": 0, "compared_pairs": 0, "findings": []})
        generate.assert_not_called()

    @unittest.skipUnless((os.environ.get("STUDYVERIFY_TEST_LLM") or os.environ.get("STUDYVERIFY_TEST_GEMINI")) == "1", "appel au fournisseur facultatif")
    async def test_live_contradiction_and_context_difference(self):
        self.add_pair("DHCP utilise UDP.", "DHCP utilise TCP.")
        response = await self.client.post("/api/rag/analyze")
        self.assertEqual(response.status_code, 200, response.text)
        finding, = response.json()["findings"]
        self.assertEqual(finding["category"], "contradiction", finding)
        self.assertEqual([citation["page"] for citation in finding["citations"]], [12, 3])
        self.store = VectorStore()
        self.add_pair("En IPv4 DHCP diffuse sur le réseau local.", "En IPv6 DHCPv6 utilise le multicast.")
        response = await self.client.post("/api/rag/analyze")
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()["findings"][0]["category"], "context_difference", response.text)

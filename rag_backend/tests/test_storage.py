import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import numpy as np
from httpx import ASGITransport, AsyncClient

from app.main import app, scoped_stores, store


class StorageTests(unittest.IsolatedAsyncioTestCase):
    async def test_scoped_documents_survive_reload_and_delete_removes_passages(self):
        with TemporaryDirectory() as directory, patch.dict(os.environ, {
            "STUDYVERIFY_INTERNAL_TOKEN": "test-key", "STUDYVERIFY_DATA_DIR": directory,
        }), patch.dict(scoped_stores, clear=True), patch.object(
            store, "_encode", side_effect=lambda texts: np.ones((len(texts), 1), dtype=np.float32),
        ):
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as client:
                left = {"X-StudyVerify-Token": "test-key", "X-StudyVerify-Scope": "a" * 64}
                right = {**left, "X-StudyVerify-Scope": "b" * 64}
                url = "/api/rag/documents"
                self.assertEqual((await client.get(url)).status_code, 403)
                response = await client.post("/api/rag/upload", headers=left, files={
                    "file": ("notes.txt", b"DHCP utilise UDP.", "text/plain"),
                })
                self.assertEqual(response.status_code, 200, response.text)
                path = f"{url}/{response.json()['document_id']}"
                self.assertTrue((Path(directory) / f"{'a' * 64}.json").exists())
                self.assertEqual((await client.get(path, headers=right)).status_code, 404)
                self.assertEqual((await client.delete(path, headers=right)).status_code, 404)
                scoped_stores.clear()
                self.assertEqual((await client.get(path, headers=left)).json()[0]["text"], "DHCP utilise UDP.")
                self.assertEqual((await client.post("/api/rag/analyze", headers=left)).status_code, 200)
                scoped_stores.clear()
                self.assertEqual((await client.get("/api/rag/results", headers=left)).json()["document_count"], 1)
                self.assertEqual((await client.delete(path, headers=left)).status_code, 200)
                scoped_stores.clear()
                self.assertIsNone((await client.get("/api/rag/results", headers=left)).json())
                response = await client.post("/api/rag/search", headers=left, json={
                    "question": "DHCP", "mode": "hybrid",
                })
                self.assertEqual(response.json(), [])

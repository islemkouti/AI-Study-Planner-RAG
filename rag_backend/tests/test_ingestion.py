import unittest
from io import BytesIO

import pymupdf
from docx import Document
from httpx import ASGITransport, AsyncClient

from app.ingestion import CHUNK_SIZE, OVERLAP, chunk_page
from app.main import MAX_UPLOAD_BYTES, app


class IngestionTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.client = AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver")
        self.addAsyncCleanup(self.client.aclose)

    async def upload(self, content, filename="Cours_Reseaux.pdf"):
        return await self.client.post("/api/rag/upload", params={"index": "false"}, files={
            "file": (filename, content, "application/pdf"),
        })

    async def test_health(self):
        self.assertEqual((await self.client.get("/health")).json(), {"status": "ok"})

    async def test_pdf_keeps_physical_page_numbers(self):
        with pymupdf.open() as document:
            document.new_page()
            document.new_page().insert_text((72, 72), "Le protocole DHCP utilise UDP.")
            response = await self.upload(document.tobytes())
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {
            "document": "Cours_Reseaux.pdf",
            "page_count": 2,
            "pages_without_text": [1],
            "passages": [{"id": "p2-1", "page": 2, "text": "Le protocole DHCP utilise UDP."}],
        })

    async def test_empty_pdf_text_is_reported(self):
        with pymupdf.open() as document:
            document.new_page()
            response = await self.upload(document.tobytes())
        self.assertEqual(response.status_code, 422)
        self.assertIn("Aucun texte extractible", response.json()["detail"])

    async def test_rejects_non_pdf_and_oversized_pdf(self):
        self.assertEqual((await self.upload(b"text", "notes.png")).status_code, 415)
        self.assertEqual((await self.upload(b"text")).status_code, 422)
        self.assertEqual((await self.upload(b"%PDF-invalid")).status_code, 422)
        self.assertEqual((await self.upload(b"x" * (MAX_UPLOAD_BYTES + 1))).status_code, 413)

    async def test_docx_and_txt_keep_native_locations(self):
        document = Document()
        document.add_paragraph("")
        document.add_paragraph("DHCP utilise UDP.")
        output = BytesIO()
        document.save(output)
        for filename, body, location in [
            ("cours.docx", output.getvalue(), "Paragraphe 2"),
            ("cours.txt", b"\nDHCP utilise UDP.", "Ligne 2"),
        ]:
            response = await self.upload(body, filename)
            self.assertEqual(response.status_code, 200, response.text)
            passage, = response.json()["passages"]
            self.assertEqual(passage["location"], location)
            self.assertNotIn("page", passage)

    def test_chunks_are_source_substrings_with_overlap(self):
        text = "".join(chr(65 + index % 26) for index in range(CHUNK_SIZE + 50))
        first, second = list(chunk_page(text))
        self.assertEqual(first, text[:CHUNK_SIZE])
        self.assertEqual(second, text[CHUNK_SIZE - OVERLAP:])

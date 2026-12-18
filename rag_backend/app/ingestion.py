from io import BytesIO
from pathlib import PurePath
from zipfile import BadZipFile, ZipFile

import pymupdf
from pydantic import BaseModel


MAX_PAGES = 200
MAX_TEXT_LENGTH = 500_000
CHUNK_SIZE = 800
OVERLAP = 120


class InvalidPDF(ValueError):
    pass


class Passage(BaseModel):
    id: str
    page: int | None = None
    location: str | None = None
    text: str


class ExtractedDocument(BaseModel):
    document: str
    passages: list[Passage]


class ExtractedPDF(ExtractedDocument):
    page_count: int
    pages_without_text: list[int]


def chunk_page(text: str):
    start = 0
    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))
        if end < len(text):
            boundary = text.rfind(" ", start + CHUNK_SIZE // 2, end)
            if boundary != -1:
                end = boundary
        passage = text[start:end].strip()
        if passage:
            yield passage
        if end == len(text):
            break
        start = end - OVERLAP


def extract_pdf(content: bytes, filename: str) -> ExtractedPDF:
    if b"%PDF-" not in content[:1024]:
        raise InvalidPDF("Le fichier ne contient pas un PDF valide.")

    passages = []
    pages_without_text = []
    text_length = 0
    try:
        with pymupdf.open(stream=content, filetype="pdf") as document:
            if document.needs_pass:
                raise InvalidPDF("Les PDF protégés par mot de passe ne sont pas pris en charge.")
            page_count = document.page_count
            if not 1 <= page_count <= MAX_PAGES:
                raise InvalidPDF(f"Le PDF doit contenir entre 1 et {MAX_PAGES} pages.")
            for number, page in enumerate(document, start=1):
                text = page.get_text("text", sort=True).strip()
                text_length += len(text)
                if text_length > MAX_TEXT_LENGTH:
                    raise InvalidPDF("Le texte extrait dépasse la limite de cette étape.")
                if not text:
                    pages_without_text.append(number)
                for index, passage in enumerate(chunk_page(text), start=1):
                    passages.append(Passage(id=f"p{number}-{index}", page=number, text=passage))
    except (pymupdf.FileDataError, RuntimeError) as error:
        raise InvalidPDF("Le PDF est illisible ou endommagé.") from error

    if not passages:
        raise InvalidPDF("Aucun texte extractible. Utilise un PDF dont le texte est sélectionnable ou passe-le à l’OCR.")
    return ExtractedPDF(document=filename, page_count=page_count,
                        pages_without_text=pages_without_text, passages=passages)


def extract_document(content: bytes, filename: str) -> ExtractedDocument:
    extension = PurePath(filename).suffix.lower()
    if extension == ".pdf":
        return extract_pdf(content, filename)
    if extension == ".txt":
        try:
            text = content.decode("utf-8-sig")
        except UnicodeError as error:
            raise InvalidPDF("Enregistre le fichier TXT en UTF-8.") from error
        label, blocks = "Ligne", text.splitlines()
    else:
        from docx import Document
        from docx.opc.exceptions import PackageNotFoundError

        try:
            with ZipFile(BytesIO(content)) as archive:
                if sum(entry.file_size for entry in archive.infolist()) > 30 * 1024 * 1024:
                    raise InvalidPDF("Le document DOCX décompressé est trop volumineux.")
            document = Document(BytesIO(content))
            label, blocks = "Paragraphe", [paragraph.text for paragraph in document.paragraphs]
        except (BadZipFile, PackageNotFoundError, KeyError, ValueError) as error:
            if isinstance(error, InvalidPDF):
                raise
            raise InvalidPDF("Le document DOCX est invalide ou endommagé.") from error
    if sum(map(len, blocks)) > MAX_TEXT_LENGTH:
        raise InvalidPDF("Le texte extrait dépasse la limite de cette étape.")
    passages = [
        Passage(id=f"b{number}-{index}", location=f"{label} {number}", text=passage)
        for number, block in enumerate(blocks, start=1)
        for index, passage in enumerate(chunk_page(block.strip()), start=1)
    ]
    if not passages:
        raise InvalidPDF("Aucun texte extractible dans ce document.")
    return ExtractedDocument(document=filename, passages=passages)

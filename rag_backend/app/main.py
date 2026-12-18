import hmac
import os
import re
from pathlib import Path
from threading import Lock
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, UploadFile
from pydantic import BaseModel, Field, StringConstraints

from app.analysis import Analysis, analyze_pairs
from app.generation import Answer, GenerationError, answer_question
from app.ingestion import ExtractedDocument, InvalidPDF, extract_document
from app.retrieval import EmbeddingUnavailable, IndexFull, SearchHit, SearchMode, Source, VectorStore


MAX_UPLOAD_BYTES = 10 * 1024 * 1024
app = FastAPI(title="StudyVerify RAG")
store = VectorStore()
scope_lock = Lock()
scoped_stores: dict[str, VectorStore] = {}


def get_store(x_studyverify_token: Annotated[str, Header()] = "",
              x_studyverify_scope: Annotated[str, Header()] = "") -> VectorStore:
    token = os.environ.get("STUDYVERIFY_INTERNAL_TOKEN", "")
    if not token and not x_studyverify_scope:
        return store
    if not token or not hmac.compare_digest(token.encode(), x_studyverify_token.encode()):
        raise HTTPException(403, "Accès réservé au serveur Study Planner.")
    if not re.fullmatch(r"[0-9a-f]{64}", x_studyverify_scope):
        raise HTTPException(400, "Périmètre documentaire invalide.")
    with scope_lock:
        if x_studyverify_scope not in scoped_stores:
            root = Path(os.environ.get("STUDYVERIFY_DATA_DIR") or Path(__file__).parents[1] / ".studyverify-data")
            scoped_stores[x_studyverify_scope] = VectorStore(root / f"{x_studyverify_scope}.json", encoder=store)
        return scoped_stores[x_studyverify_scope]


class UploadResult(ExtractedDocument):
    document_id: str | None = None
    page_count: int | None = None
    pages_without_text: list[int] | None = None


class SearchRequest(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]
    top_k: int = Field(default=5, ge=1, le=20)
    mode: SearchMode = Field(default="vector", description="vector : score cosinus. hybrid : score RRF.")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/rag/upload", response_model=UploadResult, response_model_exclude_none=True)
def upload(file: UploadFile, index_store: Annotated[VectorStore, Depends(get_store)], index: bool = True):
    filename = (file.filename or "").replace("\\", "/").rsplit("/", 1)[-1]
    if not filename.lower().endswith((".pdf", ".docx", ".txt")):
        raise HTTPException(415, "Formats pris en charge : PDF, DOCX et TXT.")
    if file.size is not None and file.size > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Le fichier dépasse 10 Mio.")
    content = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Le fichier dépasse 10 Mio.")
    try:
        pdf = extract_document(content, filename)
        document_id = index_store.add(pdf) if index else None
        return UploadResult(**pdf.model_dump(), document_id=document_id)
    except InvalidPDF as error:
        raise HTTPException(422, str(error)) from error
    except IndexFull as error:
        raise HTTPException(409, str(error)) from error
    except EmbeddingUnavailable as error:
        raise HTTPException(503, str(error)) from error


@app.post("/api/rag/search", response_model=list[SearchHit], response_model_exclude_none=True)
def search(query: SearchRequest, index_store: Annotated[VectorStore, Depends(get_store)]):
    try:
        return index_store.search(query.question, query.top_k, query.mode)
    except EmbeddingUnavailable as error:
        raise HTTPException(503, str(error)) from error


@app.post("/api/rag/ask", response_model=Answer, response_model_exclude_none=True)
def ask(query: SearchRequest, index_store: Annotated[VectorStore, Depends(get_store)]):
    try:
        return answer_question(query.question, index_store.search(query.question, query.top_k, query.mode))
    except EmbeddingUnavailable as error:
        raise HTTPException(503, str(error)) from error
    except GenerationError as error:
        raise HTTPException(error.status, str(error)) from error


@app.post("/api/rag/analyze", response_model=Analysis, response_model_exclude_none=True)
def analyze(index_store: Annotated[VectorStore, Depends(get_store)], max_pairs: int = 4):
    if not 1 <= max_pairs <= 8:
        raise HTTPException(422, "Choisis entre 1 et 8 paires.")
    try:
        revision, _ = index_store.analysis_snapshot()
        result = analyze_pairs(*index_store.comparison_pairs(max_pairs))
        if not index_store.save_analysis(revision, result.model_dump()):
            raise HTTPException(409, "Le corpus a changé pendant l’analyse. Relance la comparaison.")
        return result
    except GenerationError as error:
        raise HTTPException(error.status, str(error)) from error


@app.get("/api/rag/results", response_model=Analysis | None, response_model_exclude_none=True)
def results(index_store: Annotated[VectorStore, Depends(get_store)]):
    return index_store.analysis_snapshot()[1]


@app.get("/api/rag/workspace")
def workspace(index_store: Annotated[VectorStore, Depends(get_store)]):
    names, analysis = index_store.workspace_snapshot()
    return {"documents": [{"id": key, "name": name} for key, name in names.items()], "analysis": analysis}


@app.get("/api/rag/documents")
def documents(index_store: Annotated[VectorStore, Depends(get_store)]):
    return [{"id": key, "name": name, "status": "ready"} for key, name in index_store.documents().items()]


@app.delete("/api/rag/documents/{document_id}")
def delete_document(document_id: str, index_store: Annotated[VectorStore, Depends(get_store)]):
    if not index_store.delete(document_id):
        raise HTTPException(404, "Document introuvable.")
    return {"deleted": True}


@app.get("/api/rag/documents/{document_id}", response_model=list[Source], response_model_exclude_none=True)
def read_document(document_id: str, index_store: Annotated[VectorStore, Depends(get_store)]):
    passages = index_store.document_passages(document_id)
    if not passages:
        raise HTTPException(404, "Document introuvable.")
    return passages

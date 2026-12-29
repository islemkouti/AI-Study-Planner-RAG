"""Opt-in entry point. Existing routes and /ask retain their original behavior."""
from typing import Annotated
from fastapi import Depends, HTTPException
from app.main import app, get_store, VectorStore
from app.profiles import ProfileQuery, answer
from app.retrieval import EmbeddingUnavailable

@app.post("/api/rag/profile")
def profile(query: ProfileQuery, store: Annotated[VectorStore, Depends(get_store)]):
    try:
        return answer(store,query)
    except (ValueError, KeyError, OSError, TypeError, EmbeddingUnavailable) as exc:
        raise HTTPException(503,"Profil indisponible ou sortie Ollama invalide.") from exc

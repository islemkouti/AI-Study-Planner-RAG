import logging
import os
import base64
import json
from pathlib import Path
from tempfile import NamedTemporaryFile
from threading import Lock
from typing import Literal
from uuid import uuid4

import faiss
import numpy as np
from pydantic import BaseModel

from app.ingestion import ExtractedDocument, Passage
from app.lexical import BM25, reciprocal_rank_fusion


MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
LOCAL_MODEL = Path(__file__).resolve().parents[1] / ".model-cache" / "miniLM"
MAX_PASSAGES = 4096
HYBRID_CANDIDATES = 40
SearchMode = Literal["vector", "hybrid"]
logger = logging.getLogger(__name__)


class EmbeddingUnavailable(RuntimeError):
    pass


class IndexFull(RuntimeError):
    pass


class Source(Passage):
    document: str
    document_id: str


class SearchHit(Source):
    score: float


class VectorStore:
    def __init__(self, path: Path | None = None, encoder: "VectorStore | None" = None):
        self._lock = Lock()
        self._model_lock = Lock()
        self._model = None
        self._path = path
        self._encoder = encoder
        self._index = None
        self._sources: list[Source] = []
        self._lexical = BM25()
        self._revision = 0
        self._analysis: dict | None = None
        if path is not None and path.exists():
            snapshot = json.loads(path.read_text(encoding="utf-8"))
            self._analysis = snapshot.get("analysis")
            self._sources = [Source.model_validate(source) for source in snapshot["sources"]]
            if self._sources:
                data = np.frombuffer(base64.b64decode(snapshot["index"]), dtype=np.uint8)
                self._index = faiss.deserialize_index(data)
                if self._index.ntotal != len(self._sources):
                    raise ValueError("Index et métadonnées incohérents")
                self._lexical.add([source.text for source in self._sources])

    def _encode(self, texts: list[str]) -> np.ndarray:
        if self._encoder is not None:
            return self._encoder._encode(texts)
        with self._model_lock:
            return self._encode_with_model(texts)

    def _encode_with_model(self, texts: list[str]) -> np.ndarray:
        try:
            if self._model is None:
                from sentence_transformers import SentenceTransformer

                model_path = os.environ.get("STUDYVERIFY_EMBEDDING_MODEL_PATH") or (
                    str(LOCAL_MODEL) if (LOCAL_MODEL / "model.safetensors").is_file() else MODEL_NAME
                )
                self._model = SentenceTransformer(model_path, device="cpu")
            vectors = self._model.encode(texts, normalize_embeddings=True, show_progress_bar=False)
            return np.ascontiguousarray(vectors, dtype=np.float32)
        except Exception as error:
            logger.exception("Échec de l’encodage des passages")
            raise EmbeddingUnavailable("Le modèle d’embeddings est indisponible.") from error

    def _save(self, index, sources: list[Source], analysis: dict | None = None):
        if self._path is None:
            return
        self._path.parent.mkdir(parents=True, exist_ok=True)
        snapshot = {
            "index": base64.b64encode(faiss.serialize_index(index)).decode("ascii") if sources else "",
            "sources": [source.model_dump() for source in sources],
            "analysis": analysis,
        }
        temp_path = None
        try:
            with NamedTemporaryFile(mode="w", encoding="utf-8", dir=self._path.parent, delete=False) as temporary:
                temp_path = Path(temporary.name)
                json.dump(snapshot, temporary, ensure_ascii=False)
            temp_path.replace(self._path)
        finally:
            if temp_path is not None:
                temp_path.unlink(missing_ok=True)

    def add(self, pdf: ExtractedDocument) -> str:
        document_id = uuid4().hex
        sources = [
            Source(**passage.model_dump(), document=pdf.document, document_id=document_id)
            for passage in pdf.passages
        ]
        with self._lock:
            if len(self._sources) + len(sources) > MAX_PASSAGES:
                raise IndexFull("L’index local a atteint sa capacité.")
        vectors = self._encode([source.text for source in sources])
        with self._lock:
            if len(self._sources) + len(sources) > MAX_PASSAGES:
                raise IndexFull("L’index local a atteint sa capacité.")
            index = faiss.clone_index(self._index) if self._index is not None else faiss.IndexFlatIP(vectors.shape[1])
            index.add(vectors)
            self._save(index, self._sources + sources)
            self._index = index
            self._lexical.add([source.text for source in sources])
            self._sources.extend(sources)
            self._revision += 1
            self._analysis = None
        return document_id

    def documents(self) -> dict[str, str]:
        with self._lock:
            return {source.document_id: source.document for source in self._sources}

    def workspace_snapshot(self) -> tuple[dict[str, str], dict | None]:
        with self._lock:
            return {source.document_id: source.document for source in self._sources}, self._analysis

    def document_passages(self, document_id: str) -> list[Source]:
        with self._lock:
            return [source for source in self._sources if source.document_id == document_id]

    def analysis_snapshot(self) -> tuple[int, dict | None]:
        with self._lock:
            return self._revision, self._analysis

    def save_analysis(self, revision: int, analysis: dict) -> bool:
        with self._lock:
            if revision != self._revision:
                return False
            self._save(self._index, self._sources, analysis)
            self._analysis = analysis
            return True

    def delete(self, document_id: str) -> bool:
        with self._lock:
            keep = [index for index, source in enumerate(self._sources) if source.document_id != document_id]
            if len(keep) == len(self._sources):
                return False
            sources = [self._sources[index] for index in keep]
            index = faiss.IndexFlatIP(self._index.d) if keep else None
            if keep:
                index.add(np.stack([self._index.reconstruct(position) for position in keep]))
            self._save(index, sources)
            self._index = index
            self._sources = sources
            self._lexical = BM25()
            self._lexical.add([source.text for source in sources])
            self._revision += 1
            self._analysis = None
            return True

    def search(self, question: str, top_k: int, mode: SearchMode = "vector") -> list[SearchHit]:
        with self._lock:
            if not self._sources:
                return []
        vector = self._encode([question])
        with self._lock:
            if not self._sources:
                return []
            limit = HYBRID_CANDIDATES if mode == "hybrid" else top_k
            scores, indices = self._index.search(vector, min(limit, len(self._sources)))
            if mode == "hybrid":
                ranked = reciprocal_rank_fusion(indices[0].tolist(), self._lexical.rank(question, limit))
            else:
                ranked = list(zip(indices[0], scores[0]))
            return [
                SearchHit(**self._sources[index].model_dump(), score=float(score))
                for index, score in ranked[:top_k]
            ]

    def comparison_pairs(self, limit: int) -> tuple[int, list[tuple[Source, Source]]]:
        with self._lock:
            documents = {source.document_id for source in self._sources}
            if len(documents) < 2:
                return len(documents), []
            candidates = {}
            depth = min(HYBRID_CANDIDATES, len(self._sources))
            for start in range(0, len(self._sources), 64):
                size = min(64, len(self._sources) - start)
                vectors = self._index.reconstruct_n(start, size)
                _, neighbors = self._index.search(vectors, depth)
                for offset, indices in enumerate(neighbors):
                    left = start + offset
                    source = self._sources[left]
                    vector = [right for right in indices.tolist()
                              if self._sources[right].document_id != source.document_id]
                    lexical = [right for right in self._lexical.rank(source.text, depth)
                               if self._sources[right].document_id != source.document_id]
                    for right, score in reciprocal_rank_fusion(vector, lexical)[:2]:
                        pair = tuple(sorted((left, right)))
                        candidates[pair] = max(score, candidates.get(pair, 0))
            ranked = sorted(candidates, key=lambda pair: (-candidates[pair], pair))
            return len(documents), [(self._sources[left], self._sources[right])
                                    for left, right in ranked[:limit]]

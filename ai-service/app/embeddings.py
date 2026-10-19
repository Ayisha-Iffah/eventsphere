import numpy as np
from typing import List, Dict, Tuple
import json
import os


class EmbeddingStore:
    """In-memory vector store with cosine similarity search.
    Persists to a JSON file for durability across restarts.
    """

    PERSIST_PATH = "/tmp/esphere_embeddings.json"

    def __init__(self):
        self._store: Dict[int, List[float]] = {}
        self._load()

    def add(self, project_id: int, embedding: List[float]):
        self._store[project_id] = embedding
        self._save()

    def search(self, query_embedding: List[float], limit: int = 10) -> List[Dict]:
        if not self._store or not query_embedding:
            return []
        q = np.array(query_embedding, dtype=np.float32)
        q_norm = np.linalg.norm(q)
        if q_norm == 0:
            return []
        q = q / q_norm

        scores: List[Tuple[int, float]] = []
        for pid, emb in self._store.items():
            v = np.array(emb, dtype=np.float32)
            v_norm = np.linalg.norm(v)
            if v_norm == 0:
                continue
            score = float(np.dot(q, v / v_norm))
            scores.append((pid, score))

        scores.sort(key=lambda x: x[1], reverse=True)
        return [{"project_id": pid, "score": round(score, 4)} for pid, score in scores[:limit]]

    def _save(self):
        try:
            with open(self.PERSIST_PATH, "w") as f:
                json.dump({str(k): v for k, v in self._store.items()}, f)
        except Exception:
            pass

    def _load(self):
        if os.path.exists(self.PERSIST_PATH):
            try:
                with open(self.PERSIST_PATH) as f:
                    data = json.load(f)
                self._store = {int(k): v for k, v in data.items()}
            except Exception:
                self._store = {}

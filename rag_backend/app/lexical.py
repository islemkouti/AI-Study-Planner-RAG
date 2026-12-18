import re
import unicodedata
from collections import Counter, defaultdict
from math import log1p


def tokenize(text: str) -> list[str]:
    return re.findall(r"[^\W_]+", unicodedata.normalize("NFKC", text).casefold())


class BM25:
    def __init__(self):
        self._lengths: list[int] = []
        self._total_length = 0
        self._postings: dict[str, list[tuple[int, int]]] = defaultdict(list)

    def add(self, texts: list[str]):
        for text in texts:
            tokens = tokenize(text)
            index = len(self._lengths)
            self._lengths.append(len(tokens))
            self._total_length += len(tokens)
            for term, frequency in Counter(tokens).items():
                self._postings[term].append((index, frequency))

    def rank(self, question: str, limit: int) -> list[int]:
        if not self._total_length:
            return []
        count = len(self._lengths)
        average = self._total_length / count
        k1, b = 1.5, 0.75
        scores: dict[int, float] = defaultdict(float)
        for term in dict.fromkeys(tokenize(question)):
            postings = self._postings.get(term, [])
            idf = log1p((count - len(postings) + 0.5) / (len(postings) + 0.5))
            for index, frequency in postings:
                norm = 1 - b + b * self._lengths[index] / average
                scores[index] += idf * frequency * (k1 + 1) / (frequency + k1 * norm)
        return sorted(scores, key=lambda index: (-scores[index], index))[:limit]


def reciprocal_rank_fusion(*rankings: list[int]) -> list[tuple[int, float]]:
    scores: dict[int, float] = defaultdict(float)
    for ranking in rankings:
        for rank, index in enumerate(ranking, start=1):
            scores[index] += 1 / (60 + rank)
    return sorted(scores.items(), key=lambda item: -item[1])

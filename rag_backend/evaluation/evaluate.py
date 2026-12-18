import argparse
import html
import json
import os
from importlib.metadata import version
from pathlib import Path
from statistics import mean
from time import perf_counter, sleep

from dotenv import dotenv_values

from app.analysis import analyze_pairs
from app.generation import GenerationError, answer_question
from app.ingestion import extract_document
from app.retrieval import MODEL_NAME, VectorStore


def measure(action):
    start = perf_counter()
    result = action()
    return result, round((perf_counter() - start) * 1000, 2)


def with_provider_retry(action):
    for delay in (2, 5):
        try:
            return action()
        except GenerationError as error:
            if error.status not in (429, 502):
                raise
            if error.status == 429:
                headers = getattr(error.__cause__, "headers", {})
                retry_after = headers.get("Retry-After", "")
                delay = int(retry_after) + 1 if retry_after.isdecimal() else 60
                if delay > 60:
                    raise
            sleep(delay)
    return action()


def add_docs(store, documents):
    for name, text in documents.items():
        store.add(extract_document(text.encode("utf-8"), name))


def evaluate_questions(dataset, store, mode, live):
    rows = []
    for case in dataset["questions"]:
        hits, latency = measure(lambda: store.search(case["question"], 5, mode))
        ranks = [(hit.document, hit.id) for hit in hits]
        expected = {tuple(item) for item in case["passages"]}
        relevant = [index for index, hit in enumerate(ranks, 1) if hit in expected]
        row = {"id": case["id"], "ranking": ranks, "retrieval_ms": latency}
        if expected:
            row.update(recall_at_5=len(relevant) / len(expected), reciprocal_rank=1 / min(relevant) if relevant else 0)
        if live:
            answer, row["generation_ms"] = measure(
                lambda: with_provider_retry(lambda: answer_question(case["question"], hits))
            )
            row["answer"] = answer.model_dump()
            row["expected_answer_ok"] = (
                answer.status == "answered" and all(term in answer.answer.casefold() for term in case["answer_terms"])
                if expected else answer.status == "insufficient_evidence"
            )
            by_id = {(hit.document_id, hit.id): hit for hit in hits}
            row["citations"] = len(answer.citations)
            row["correct_citations"] = sum(
                (citation.document, citation.passage_id) in expected
                and (hit := by_id.get((citation.document_id, citation.passage_id))) is not None
                and citation.quote in hit.text and citation.location == hit.location and citation.page == hit.page
                for citation in answer.citations
            )
        rows.append(row)
    answerable = [row for row in rows if "recall_at_5" in row]
    summary = {
        "Recall@5": mean(row["recall_at_5"] for row in answerable),
        "MRR": mean(row["reciprocal_rank"] for row in answerable),
        "Latence recherche moyenne (ms)": mean(row["retrieval_ms"] for row in rows),
    }
    if live:
        cited = sum(row["citations"] for row in rows)
        summary["Citation Accuracy"] = sum(row["correct_citations"] for row in rows) / cited if cited else None
        summary["Réponses attendues ou abstentions"] = sum(row["expected_answer_ok"] for row in rows) / len(rows)
        summary["Latence génération moyenne (ms)"] = mean(row["generation_ms"] for row in rows)
    return {"metrics": summary, "cases": rows}


def evaluate_comparisons(dataset, model):
    rows = []
    for case in dataset["comparisons"]:
        store = VectorStore(encoder=model)
        add_docs(store, {"gauche.txt": case["left"], "droite.txt": case["right"]})
        def analyze():
            pairs = store.comparison_pairs(1)
            return with_provider_retry(lambda: analyze_pairs(*pairs))

        result, latency = measure(analyze)
        finding, = result.findings
        rows.append({"id": case["id"], "expected": case["category"], "predicted": finding.category,
                     "latency_ms": latency, "finding": finding.model_dump()})
    categories = sorted({row["expected"] for row in rows})
    by_category = {}
    for category in categories:
        true = sum(row["expected"] == row["predicted"] == category for row in rows)
        predicted = sum(row["predicted"] == category for row in rows)
        expected = sum(row["expected"] == category for row in rows)
        precision, recall = (true / predicted if predicted else 0), true / expected
        by_category[category] = {"precision": precision, "recall": recall,
                                 "f1": 2 * precision * recall / (precision + recall) if precision + recall else 0}
    summary = {f"{metric} macro": mean(row[key] for row in by_category.values())
               for key, metric in [("precision", "Précision"), ("recall", "Rappel"), ("f1", "F1")]}
    summary["Latence analyse moyenne (ms)"] = mean(row["latency_ms"] for row in rows)
    return {"metrics": summary, "by_category": by_category, "cases": rows}


def write_report(results, path):
    sections = []
    for mode, result in results["runs"].items():
        rows = []
        for metric, value in result["metrics"].items():
            label = "indisponible" if value is None else f"{value:.3f}"
            bar = f'<meter min="0" max="1" value="{value}"></meter>' if value is not None and 0 <= value <= 1 and "(ms)" not in metric else ""
            rows.append(f"<tr><th>{html.escape(metric)}</th><td>{label}</td><td>{bar}</td></tr>")
        sections.append(f"<h2>{html.escape(mode)}</h2><table>{''.join(rows)}</table>")
    path.write_text(
        '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Étude StudyVerify</title>'
        '<style>body{font:16px system-ui;max-width:850px;margin:3rem auto}th,td{text-align:left;padding:.5rem;border-bottom:1px solid #ccc}meter{width:12rem}</style>'
        f'<h1>Évaluation StudyVerify</h1><p>{html.escape(results["provenance"])}</p>{"".join(sections)}</html>',
        encoding="utf-8",
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--live", action="store_true", help="Évalue aussi la génération et V3 avec le fournisseur configuré.")
    parser.add_argument("--output", type=Path, default=Path("evaluation/results"))
    args = parser.parse_args()
    if args.live:
        for key, value in dotenv_values("../.env").items():
            if key in {"STUDYVERIFY_LLM_PROVIDER", "OLLAMA_BASE_URL", "OLLAMA_MODEL",
                       "STUDYVERIFY_GEMINI_API_KEY", "GEMINI_API_KEY", "GEMINI_MODEL",
                       "GROQ_API_KEY", "GROQ_MODEL"} and value:
                os.environ.setdefault(key, value)
    dataset = json.loads(Path("evaluation/dataset.json").read_text(encoding="utf-8"))
    store = VectorStore()
    add_docs(store, dataset["documents"])
    store.search("DHCP", 1)
    runs = {name: evaluate_questions(dataset, store, mode, args.live)
            for name, mode in [("V1 — FAISS", "vector"), ("V2 — FAISS + BM25 + RRF", "hybrid")]}
    if args.live:
        runs["V3 — Comparaison des affirmations"] = evaluate_comparisons(dataset, store)
    args.output.mkdir(parents=True, exist_ok=True)
    provider = os.environ.get("STUDYVERIFY_LLM_PROVIDER", "gemini").strip().lower()
    model_variable, default_model = {
        "groq": ("GROQ_MODEL", "openai/gpt-oss-20b"),
        "ollama": ("OLLAMA_MODEL", "qwen2.5:7b"),
        "gemini": ("GEMINI_MODEL", "gemini-3.5-flash-lite"),
    }[provider]
    model = os.environ.get(model_variable, "").strip() or default_model
    results = {
        "provenance": dataset["provenance"], "sources": dataset.get("sources", {}),
        "configuration": {
            "embeddings": MODEL_NAME, "top_k": 5,
            "generation": {"provider": provider, "model": model} if args.live else None,
            "versions": {name: version(name) for name in ("sentence-transformers", "faiss-cpu", "numpy")},
        },
        "runs": runs,
    }
    (args.output / "metrics.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    write_report(results, args.output / "rapport.html")
    for mode, run in runs.items():
        print(mode, json.dumps(run["metrics"], ensure_ascii=False))


if __name__ == "__main__":
    main()

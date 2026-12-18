"""Refresh factual programme/score data from public Tunisian orientation tables.

Run manually: python scripts/import-bac-orientation.py
The source republishes Ministry guide and principal-round last-admitted scores.
Missing scores remain null, never zero. No student marks are collected.
"""
import json
import re
from html import unescape
from pathlib import Path
from datetime import date
import requests

TRACKS = ["technique", "mathematiques", "lettres", "sciences-experimentales", "informatique", "sport"]
ROOT = Path(__file__).resolve().parents[1]


def plain(value):
    return unescape(re.sub(r"<[^>]+>", "", value)).strip()


def main():
    programmes = {}
    counts = {}
    for track in TRACKS:
        url = f"https://www.reviserbac.tn/orientation/bac/{track}"
        response = requests.get(url, timeout=60)
        response.raise_for_status()
        html = response.content.decode("utf-8")
        table = re.search(r"<tbody>(.*?)</tbody>", html, re.S)
        if not table:
            raise ValueError(f"Missing programme table: {url}")
        count = 0
        for row in re.findall(r"<tr[^>]*>(.*?)</tr>", table[1], re.S):
            cells = re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)
            if len(cells) != 6:
                raise ValueError(f"Unexpected columns: {track}")
            code = re.search(r'/orientation/code/(\d+)', cells[0])[1]
            labels = re.findall(r'<bdi lang="ar">(.*?)</bdi>', cells[0], re.S)
            if len(labels) != 2:
                raise ValueError(f"Unexpected programme labels: {code}")
            entry = programmes.setdefault(code, {"code": code, "name": plain(labels[0]), "institution": plain(labels[1]), "tracks": {}})
            scores = {}
            for year, cell in zip([2026, 2025, 2024, 2023], cells[1:5]):
                value = plain(cell)
                scores[str(year)] = float(value.replace(",", ".")) if re.fullmatch(r"\d+,\d+", value) else None
            entry["tracks"][track] = scores
            count += 1
        if count < 100:
            raise ValueError(f"Incomplete table: {track} ({count})")
        counts[track] = count
    result = {"edition": 2026, "round": "Tour principal", "retrievedAt": date.today().isoformat(), "source": "https://www.reviserbac.tn/orientation", "officialScores": "https://www.reviserbac.tn/pdf/orientation/dernier-oriente-principale-2026.pdf", "counts": counts, "programmes": list(programmes.values())}
    destination = ROOT / "src/lib/bac-orientation.json"
    destination.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Imported {len(programmes)} programmes: {counts}")


if __name__ == "__main__":
    main()

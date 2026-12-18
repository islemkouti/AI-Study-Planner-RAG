import csv
from collections import defaultdict
from decimal import Decimal, InvalidOperation
from pathlib import Path


DATA_DIR = Path(__file__).resolve().parents[1] / "data" / "onet"
CODE = "O*NET-SOC Code"
DIMENSIONS = {
    "Realistic": "realiste",
    "Investigative": "investigateur",
    "Artistic": "artistique",
    "Social": "social",
    "Enterprising": "entreprenant",
    "Conventional": "conventionnel",
}


def read_csv(path):
    with path.open(encoding="utf-8-sig", newline="") as source:
        yield from csv.DictReader(source)


def main():
    raw = DATA_DIR / "raw"
    titles = {}
    for row in read_csv(raw / "occupation_data.csv"):
        code, title = row[CODE].strip(), row["Title"].strip()
        if not code or not title or (code in titles and titles[code] != title):
            raise ValueError(f"Code ou titre invalide dans le catalogue : {code!r}")
        titles[code] = title

    scale = next(row for row in read_csv(DATA_DIR / "scales_reference.csv")
                 if row["Scale ID"] == "OI")
    minimum, maximum = Decimal(scale["Minimum"]), Decimal(scale["Maximum"])
    profiles = defaultdict(dict)
    ignored_rows = 0
    for row in read_csv(raw / "career_interest_types.csv"):
        if row["Scale ID"] != "OI":
            ignored_rows += 1
            continue
        code = row[CODE].strip()
        dimension = row["Element Name"].strip()
        if code not in titles or dimension not in DIMENSIONS:
            raise ValueError(f"Code ou dimension inconnue : {code!r}, {dimension!r}")
        try:
            score = Decimal(row["Data Value"].strip())
        except InvalidOperation as error:
            raise ValueError(f"Score illisible : {code}, {dimension}") from error
        if not score.is_finite() or not minimum <= score <= maximum:
            raise ValueError(f"Score hors echelle : {code}, {dimension}, {score}")
        previous = profiles[code].get(dimension, score)
        if previous != score:
            raise ValueError(f"Scores contradictoires : {code}, {dimension}")
        profiles[code][dimension] = score

    complete_codes = sorted(code for code, scores in profiles.items()
                            if scores.keys() == DIMENSIONS.keys())
    output = DATA_DIR / "processed" / "occupation_interests.csv"
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("w", encoding="utf-8", newline="") as destination:
        writer = csv.writer(destination)
        writer.writerow(["code_metier", "titre", *DIMENSIONS.values()])
        for code in complete_codes:
            writer.writerow([code, titles[code], *(profiles[code][name] for name in DIMENSIONS)])

    print(f"Lignes hors echelle OI ignorees : {ignored_rows}")
    print(f"Metiers sans profil OI : {len(titles.keys() - profiles.keys())}")
    print(f"Profils OI incomplets mis de cote : {len(profiles) - len(complete_codes)}")
    print(f"Profils complets exportes : {len(complete_codes)}")
    print(f"Fichier genere : {output}")


if __name__ == "__main__":
    main()

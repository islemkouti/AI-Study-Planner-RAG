import csv
from collections import Counter, defaultdict
from math import isfinite
from pathlib import Path


DATA_DIR = Path(__file__).resolve().parents[1] / "data" / "onet"
CODE = "O*NET-SOC Code"
DIMENSIONS = (
    "Realistic", "Investigative", "Artistic",
    "Social", "Enterprising", "Conventional",
)


def read_csv(path):
    with path.open(encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        return reader.fieldnames, list(reader)


def inspect_csv(filename):
    columns, rows = read_csv(DATA_DIR / "raw" / filename)
    duplicates = Counter(tuple(row[column] for column in columns) for row in rows)
    missing = {
        column: sum(not (row[column] or "").strip() for row in rows)
        for column in columns
    }
    print(f"\n{filename}: {len(rows)} lignes, {len(columns)} colonnes")
    print("Colonnes:", ", ".join(columns))
    print("Valeurs manquantes par colonne:", missing)
    print("Lignes identiques en trop:", sum(count - 1 for count in duplicates.values()))
    return rows


def numeric_value(value):
    try:
        number = float(value)
    except (ValueError, TypeError):
        return None
    return number if isfinite(number) else None


def main():
    occupations = inspect_csv("occupation_data.csv")
    interests = inspect_csv("career_interest_types.csv")
    occupation_counts = Counter(row[CODE] for row in occupations if row[CODE])
    interest_codes = {row[CODE] for row in interests if row[CODE]}
    print(f"\nCodes metier distincts: {len(occupation_counts)} (metiers), "
          f"{len(interest_codes)} (interets)")
    print("Codes repetes dans la table des metiers:",
          sum(count > 1 for count in occupation_counts.values()))
    print("Codes d'interets absents de la table des metiers:",
          len(interest_codes - occupation_counts.keys()))

    _, scale_rows = read_csv(DATA_DIR / "scales_reference.csv")
    scales = {
        row["Scale ID"]: (float(row["Minimum"]), float(row["Maximum"]))
        for row in scale_rows
    }
    by_scale = defaultdict(list)
    keys = Counter()
    oi_profiles = defaultdict(lambda: defaultdict(list))
    for row in interests:
        scale = row["Scale ID"]
        element = row["Element Name"]
        score = numeric_value(row["Data Value"])
        by_scale[scale].append((element, score))
        keys[row[CODE], element, scale] += 1
        if scale == "OI" and row[CODE]:
            oi_profiles[row[CODE]][element].append(score)

    for scale, entries in sorted(by_scale.items()):
        scores = [score for _, score in entries if score is not None]
        elements = sorted({element for element, _ in entries})
        bounds = scales.get(scale)
        outside = sum(not bounds[0] <= score <= bounds[1] for score in scores) if bounds else "?"
        interval = f"{min(scores)} a {max(scores)}" if scores else "aucun"
        print(f"\nEchelle {scale}: {len(entries)} lignes, scores observes {interval}")
        print("Elements:", ", ".join(elements))
        print(f"Scores non numeriques ou vides: {len(entries) - len(scores)}")
        print(f"Scores hors echelle: {outside}")

    low, high = scales["OI"]
    complete = sum(
        set(profile) == set(DIMENSIONS)
        and all(len(scores) == 1 and scores[0] is not None and low <= scores[0] <= high
                for scores in profile.values())
        for profile in oi_profiles.values()
    )
    print("\nCles repetees (metier + element + echelle):",
          sum(count > 1 for count in keys.values()))
    print(f"Profils RIASEC valides: {complete}/{len(oi_profiles)} metiers avec des scores OI")
    absent = sorted(occupation_counts.keys() - oi_profiles.keys())
    print(f"Metiers sans profil OI: {len(absent)}")
    print("Codes sans profil OI:", ", ".join(absent))


if __name__ == "__main__":
    main()

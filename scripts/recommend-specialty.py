import argparse
import csv
import math
from pathlib import Path


PROFILES = Path(__file__).resolve().parents[1] / "data" / "onet" / "processed" / "specialty_interests.csv"
DIMENSIONS = ("realiste", "investigateur", "artistique", "social", "entreprenant", "conventionnel")
LABELS = {"reseaux": "Réseaux", "systemes-embarques": "Systèmes embarqués"}
SPECIALTY_LABELS = {
    **LABELS,
    "genie-logiciel": "Génie logiciel",
    "business-intelligence": "Business Intelligence",
}


def load_profiles():
    with PROFILES.open(encoding="utf-8-sig", newline="") as source:
        return {
            row["specialite"]: tuple(float(row[dimension]) for dimension in DIMENSIONS)
            for row in csv.DictReader(source)
        }


def rank_specialties(ratings, profiles):
    student_norm = math.hypot(*ratings)
    results = []
    for specialty, profile in profiles.items():
        dot_product = math.fsum(rating * score for rating, score in zip(ratings, profile))
        similarity = dot_product / (student_norm * math.hypot(*profile))
        results.append((specialty, min(1.0, similarity)))
    return sorted(results, key=lambda result: result[1], reverse=True)


def main():
    parser = argparse.ArgumentParser(
        description="Classe les spécialités selon les six réponses RIASEC."
    )
    parser.add_argument(
        "notes", type=int, nargs=6, metavar="NOTE",
        help="Ordre : réaliste, investigateur, artistique, social, entreprenant, conventionnel.",
    )
    args = parser.parse_args()
    if any(not 1 <= note <= 7 for note in args.notes):
        parser.error("Chaque note doit être un entier entre 1 et 7.")

    print("Classement par similarité cosinus")
    for rank, (specialty, similarity) in enumerate(rank_specialties(args.notes, load_profiles()), 1):
        print(f"{rank}. {SPECIALTY_LABELS.get(specialty, specialty)} — {similarity:.6f}")


if __name__ == "__main__":
    main()

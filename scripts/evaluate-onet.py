import argparse
import csv
import json
import math
import random
import runpy
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ENGINE = runpy.run_path(str(Path(__file__).with_name("recommend-specialty.py")))
DIMENSIONS = ENGINE["DIMENSIONS"]
LABELS = ENGINE["SPECIALTY_LABELS"]
TARGET = "specialite_preferee"


def read_responses(path):
    responses = []
    with path.open(encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        if reader.fieldnames != [*DIMENSIONS, TARGET]:
            raise ValueError("En-tête CSV inattendu. Utilise le modèle reponses_etudiants.csv.")
        for row in reader:
            try:
                notes = tuple(int(row[name]) for name in DIMENSIONS)
                preference = row[TARGET].strip()
                if None in row or any(not 1 <= note <= 7 for note in notes):
                    raise ValueError()
                if preference not in (*LABELS, "indecis"):
                    raise ValueError()
            except (ValueError, TypeError, AttributeError) as error:
                raise ValueError(f"Ligne {reader.line_num} invalide : "
                                 "six entiers de 1 à 7 et une préférence valide attendus.") from error
            responses.append((notes, preference))
    return responses


def show_agreement(label, expected, predicted):
    counts = Counter(zip(expected, predicted))
    totals = Counter(expected)
    correct = sum(counts[specialty, specialty] for specialty in LABELS)
    print(f"\n{label} — accord global : {correct}/{len(expected)} "
          f"({correct / len(expected):.1%})")
    for specialty, name in LABELS.items():
        total = totals[specialty]
        hits = counts[specialty, specialty]
        result = f"{hits}/{total} ({hits / total:.1%})" if total else "aucune réponse"
        print(f"  {name} : {result}")

    print("Matrice de confusion — lignes : préférence déclarée, colonnes : première suggestion")
    headings = ["Préférence", *LABELS]
    widths = [len(heading) for heading in headings]
    widths[0] = max(widths)
    print("  ".join(heading.ljust(width) for heading, width in zip(headings, widths)))
    for actual in LABELS:
        cells = [actual, *(str(counts[actual, guess]) for guess in LABELS)]
        print("  ".join(cell.ljust(width) for cell, width in zip(cells, widths)))


def split_responses(responses):
    rng = random.Random(42)
    training, test = [], []
    for specialty in LABELS:
        group = [row for row in responses if row[1] == specialty]
        if len(group) < 2:
            raise ValueError(f"Il faut au moins deux réponses pour {LABELS[specialty]} "
                             "afin d'en garder une dans chaque groupe.")
        rng.shuffle(group)
        test_size = max(1, round(len(group) * 0.25))
        test.extend(group[:test_size])
        training.extend(group[test_size:])
    return training, test


def train_logistic(training):
    classes = list(LABELS)
    class_indices = {label: index for index, label in enumerate(classes)}
    weights = [[0.0] * len(DIMENSIONS) for _ in classes]
    intercepts = [0.0] * len(classes)
    steps = 1000
    learning_rate = 0.2
    regularization = 0.01
    samples = [
        ([(note - 4) / 3 for note in notes], class_indices[label])
        for notes, label in training
    ]
    for _ in range(steps):
        gradients = [[0.0] * len(DIMENSIONS) for _ in classes]
        intercept_gradients = [0.0] * len(classes)
        for features, expected in samples:
            scores = linear_scores(features, weights, intercepts)
            maximum = max(scores)
            exponentials = [math.exp(score - maximum) for score in scores]
            denominator = sum(exponentials)
            for index, exponential in enumerate(exponentials):
                error = exponential / denominator - (index == expected)
                intercept_gradients[index] += error
                for feature, value in enumerate(features):
                    gradients[index][feature] += error * value
        for index, (class_weights, class_gradients) in enumerate(zip(weights, gradients)):
            intercepts[index] -= learning_rate * intercept_gradients[index] / len(samples)
            weights[index] = [
                weight - learning_rate * (gradient / len(samples) + regularization * weight)
                for weight, gradient in zip(class_weights, class_gradients)
            ]
    coefficients = [[weight / 3 for weight in class_weights] for class_weights in weights]
    return {
        "type": "multinomial-logistic-regression",
        "dimensions": DIMENSIONS,
        "classes": classes,
        "coefficients": coefficients,
        "intercepts": [
            intercept - 4 * sum(class_coefficients)
            for intercept, class_coefficients in zip(intercepts, coefficients)
        ],
    }


def linear_scores(notes, coefficients, intercepts):
    return [
        intercept + sum(note * weight for note, weight in zip(notes, class_weights))
        for class_weights, intercept in zip(coefficients, intercepts)
    ]


def predict(notes, model):
    scores = linear_scores(notes, model["coefficients"], model["intercepts"])
    return model["classes"][scores.index(max(scores))]


def main():
    parser = argparse.ArgumentParser(description="Évalue le moteur O*NET et compare une régression logistique.")
    parser.add_argument("csv", type=Path, nargs="?", default=ROOT / "data/onet/reponses_etudiants.csv")
    parser.add_argument("--train", action="store_true", help="Entraîne le modèle et compare sur le groupe de test.")
    parser.add_argument("--model-out", type=Path, help="Exporte les coefficients du modèle en JSON avec --train.")
    args = parser.parse_args()
    if args.model_out and (not args.train or args.model_out.resolve() == args.csv.resolve()):
        parser.error("--model-out exige --train et un chemin distinct du CSV.")

    try:
        responses = read_responses(args.csv)
        decided = [(notes, label) for notes, label in responses if label != "indecis"]
        print(f"Réponses : {len(responses)}. Préférences exprimées : {len(decided)}. "
              f"Indécis : {len(responses) - len(decided)}.")
        if not decided:
            print("Ajoute des réponses avec une préférence pour calculer l'accord.")
            return

        all_profiles = ENGINE["load_profiles"]()
        profiles = {label: all_profiles[label] for label in LABELS}
        if args.train:
            training, test = split_responses(decided)
            model = train_logistic(training)
            print(f"Entraînement : {len(training)}. Test : {len(test)}.")
        else:
            test = decided

        notes, expected = zip(*test)
        baseline = [ENGINE["rank_specialties"](ratings, profiles)[0][0] for ratings in notes]
        show_agreement("Similarité cosinus", expected, baseline)
        if args.train:
            show_agreement("Régression logistique multiclasse", expected, [predict(row, model) for row in notes])
            if args.model_out:
                with args.model_out.open("x", encoding="utf-8") as output:
                    json.dump(model, output, indent=2)
    except (OSError, ValueError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()

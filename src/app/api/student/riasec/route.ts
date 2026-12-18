import { appendFile, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { ENGINEERING_SPECIALTIES, isEngineeringSpecialty } from "@/lib/engineeringSpecialties";
import { centerRiasecProfile, riasecDimensions, validRiasecRatings } from "@/lib/riasecQuestions";

const specialties = ENGINEERING_SPECIALTIES.map(specialty => specialty.id);

function isNumericVector(value: unknown, length: number): value is number[] {
  return Array.isArray(value) && value.length === length && value.every(Number.isFinite);
}

async function logisticRanking(path: string, ratings: number[]) {
  const model = JSON.parse(await readFile(resolve(path), "utf8"));
  if (model?.type !== "multinomial-logistic-regression" ||
      !Array.isArray(model.dimensions) || model.dimensions.length !== riasecDimensions.length ||
      !riasecDimensions.every((dimension, index) => model.dimensions[index] === dimension) ||
      !Array.isArray(model.classes) || model.classes.length !== specialties.length ||
      !specialties.every(id => model.classes.includes(id)) ||
      !Array.isArray(model.coefficients) || model.coefficients.length !== specialties.length ||
      !model.coefficients.every((row: unknown) => isNumericVector(row, riasecDimensions.length)) ||
      !isNumericVector(model.intercepts, specialties.length)) {
    throw new Error("Modèle RIASEC incompatible");
  }

  const weights: number[][] = model.coefficients;
  const classes: string[] = model.classes;
  const logits = weights.map((row, index) =>
    model.intercepts[index] + row.reduce((sum, weight, feature) => sum + weight * ratings[feature], 0)
  );
  if (!logits.every(Number.isFinite)) throw new Error("Scores RIASEC invalides");
  const maximum = Math.max(...logits);
  const exponentials = logits.map(score => Math.exp(score - maximum));
  const total = exponentials.reduce((sum, value) => sum + value, 0);
  return classes.map((id, index) => ({ id, score: exponentials[index] / total }))
    .sort((a, b) => b.score - a.score);
}

async function cosineRanking(ratings: number[]) {
  const csv = await readFile(join(process.cwd(), "data", "onet", "processed", "specialty_interests.csv"), "utf8");
  const [header, ...lines] = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  if (header !== ["specialite", "nombre_metiers", ...riasecDimensions].join(",")) {
    throw new Error("Colonnes des profils RIASEC incompatibles");
  }
  const profiles = new Map<string, number[]>();
  for (const line of lines) {
    const [id, , ...values] = line.split(",");
    const scores = values.map(Number);
    if (!isEngineeringSpecialty(id) || profiles.has(id) || scores.length !== riasecDimensions.length ||
        !scores.every(score => Number.isFinite(score) && score >= 1 && score <= 7)) {
      throw new Error("Profil RIASEC invalide");
    }
    profiles.set(id, scores);
  }
  if (profiles.size !== specialties.length) throw new Error("Profils RIASEC incomplets");

  const preferences = centerRiasecProfile(ratings);
  const norm = Math.hypot(...preferences);
  return [...profiles].map(([id, scores]) => {
    const profile = centerRiasecProfile(scores);
    const dotProduct = profile.reduce((sum, score, index) => sum + score * preferences[index], 0);
    return { id, score: dotProduct / (norm * Math.hypot(...profile)) };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score);
}

export async function POST(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") {
    return NextResponse.json({ error: "Connectez-vous avec un compte étudiant." }, { status: 401 });
  }
  if (user.studyProfile !== "ingenieur" || user.studyYear !== 1) {
    return NextResponse.json({ error: "Ce questionnaire concerne la première année du cycle ingénieur." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const ratings: unknown = body?.ratings;
  if (!validRiasecRatings(ratings)) {
    return NextResponse.json({ error: "Donne six notes entières de 1 à 7." }, { status: 400 });
  }

  const preference: unknown = body.preference;
  if (preference !== undefined && preference !== "indecis" && !isEngineeringSpecialty(preference)) {
    return NextResponse.json({ error: "Choisis une spécialité ou indique que tu hésites." }, { status: 400 });
  }

  const modelPath = process.env.RIASEC_MODEL_PATH?.trim();
  let ranking: { id: string; score: number }[];
  try {
    ranking = ratings.every(note => note === ratings[0]) ? []
      : modelPath ? await logisticRanking(modelPath, ratings) : await cosineRanking(ratings);
  } catch (error) {
    console.error("Impossible de calculer le classement RIASEC", error);
    return NextResponse.json({ error: "Le classement RIASEC est momentanément indisponible." }, { status: 503 });
  }

  if (preference !== undefined) {
    try {
      const path = join(process.cwd(), "data", "onet", "reponses_etudiants.csv");
      await appendFile(path, `${[...ratings, preference].join(",")}\n`, "utf8");
    } catch (error) {
      console.error("Impossible d'enregistrer la réponse RIASEC", error);
      return NextResponse.json({ error: "La réponse n’a pas pu être enregistrée." }, { status: 503 });
    }
  }
  return NextResponse.json(ranking, { headers: { "X-RIASEC-Method": modelPath ? "logistic" : "cosine" } });
}

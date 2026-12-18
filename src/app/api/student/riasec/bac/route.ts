import { appendFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { validBacRiasecPreference } from "@/lib/bacRiasec";
import { isBacTrack } from "@/lib/bacTracks";
import { validRiasecRatings } from "@/lib/riasecQuestions";

export async function POST(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") {
    return NextResponse.json({ error: "Connectez-vous avec un compte étudiant." }, { status: 401 });
  }

  // The student completes the questionnaire before saving their study profile.
  const body = await request.json().catch(() => null);
  if (body?.consent !== true || !isBacTrack(body.track) || !validRiasecRatings(body.ratings) ||
      !validBacRiasecPreference(body.preference)) {
    return NextResponse.json({ error: "Les réponses ou le consentement sont incomplets." }, { status: 400 });
  }

  const { track, ratings, preference } = body;
  try {
    const file = join(process.cwd(), "data", "onet", "reponses_bac.jsonl");
    await appendFile(file, JSON.stringify({ track, ratings, preference }) + "\n", "utf8");
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Impossible d’enregistrer la réponse RIASEC bac", error);
    return NextResponse.json({ error: "La réponse n’a pas pu être enregistrée." }, { status: 503 });
  }
}

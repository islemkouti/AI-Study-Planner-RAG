import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { hasStudyLevel, subjectsForProfile } from "@/lib/studyProfiles";

type Context = { params: Promise<{ action: string[] }> };

async function proxy(request: Request, context: Context) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT" || !hasStudyLevel(user)) {
    return NextResponse.json({ detail: "Connecte-toi avec un compte étudiant." }, { status: 401 });
  }
  const subjectId = new URL(request.url).searchParams.get("subject");
  const subjects = subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty);
  if (!subjects.some(subject => subject.id === subjectId)) {
    return NextResponse.json({ detail: "Matière non accessible." }, { status: 403 });
  }
  const { action } = await context.params;
  const route = action.join("/");
  const document = /^documents\/[a-f0-9]{32}$/.test(route);
  const allowed = request.method === "GET" ? ["workspace", "documents", "results"].includes(route) || document
    : request.method === "DELETE" ? document
    : ["upload", "ask", "analyze", "profile"].includes(route);
  if (!allowed) return NextResponse.json({ detail: "Opération inconnue." }, { status: 404 });

  const token = process.env.STUDYVERIFY_INTERNAL_TOKEN;
  if (!token) return NextResponse.json({ detail: "Le service StudyVerify doit être configuré." }, { status: 503 });
  const base = process.env.STUDYVERIFY_URL ?? "http://127.0.0.1:8000";
  const scope = createHash("sha256").update(JSON.stringify([user.id, subjectId])).digest("hex");
  const headers = new Headers({ "X-StudyVerify-Token": token, "X-StudyVerify-Scope": scope });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  try {
    let body: ReadableStream<Uint8Array> | undefined;
    if (request.method === "POST" && route !== "analyze" && request.body) {
      let size = 0;
      const limit = route === "upload" ? 11 * 1024 * 1024 : 4096;
      body = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          size += chunk.byteLength;
          if (size > limit) throw new RangeError("Requête trop volumineuse.");
          controller.enqueue(chunk);
        },
      }));
    }
    const options: RequestInit & { duplex?: "half" } = {
      method: request.method, headers,
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(route === "workspace" ? 8_000 : 120_000)]),
      cache: "no-store", redirect: "error",
    };
    if (body) { options.body = body; options.duplex = "half"; }
    const response = await fetch(new URL(`/api/rag/${route}`, base), options);
    return new NextResponse(await response.text(), {
      status: response.status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return NextResponse.json({ detail: "StudyVerify a dépassé le délai de réponse. Réessaie." }, { status: 504 });
    }
    if (error instanceof Error && error.cause instanceof RangeError) {
      return NextResponse.json({ detail: "Requête trop volumineuse." }, { status: 413 });
    }
    return NextResponse.json({ detail: "Le service StudyVerify est indisponible." }, { status: 503 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;

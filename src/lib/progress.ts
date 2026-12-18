import type { Prisma } from "@prisma/client";
import { ALL_SUBJECTS, ALL_CHAPTERS } from "@/lib/studyProfiles";

export async function ensureProgressChapter(tx: Prisma.TransactionClient, subjectId: string, name: string) {
  const catalog = ALL_SUBJECTS.find(s => s.id === subjectId);
  const order = ALL_CHAPTERS[subjectId]?.findIndex(c => c.name === name) ?? -1;
  if (!catalog || order < 0) throw new Error("UNKNOWN_CHAPTER");
  const subject = await tx.subject.upsert({ where: { slug: subjectId }, update: {},
    create: { slug: subjectId, nom: catalog.name, couleur: catalog.color } });
  const existing = await tx.chapter.findFirst({ where: { subjectId: subject.id, nom: name } });
  if (existing) return existing;
  const last = await tx.chapter.aggregate({ where: { subjectId: subject.id }, _max: { ordre: true } });
  return tx.chapter.create({ data: { subjectId: subject.id, nom: name, ordre: (last._max.ordre ?? 0) + 1 } });
}

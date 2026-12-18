import { prisma } from "@/lib/prisma";
import { studentCatalogue } from "@/lib/studentCatalogue";

export async function syncStudyCatalogue() {
  const catalogue = [...new Map(studentCatalogue().map(entry => [entry.subject.id, entry])).values()];
  let chapters = 0;
  for (const { subject, chapters: scheduledChapters } of catalogue) {
    await prisma.$transaction(async tx => {
      const record = await tx.subject.upsert({
        where: { slug: subject.id },
        update: { nom: subject.name, couleur: subject.color, active: true },
        create: { slug: subject.id, nom: subject.name, couleur: subject.color },
      });
      const existing = await tx.chapter.findMany({ where: { subjectId: record.id }, select: { nom: true, ordre: true } });
      let ordre = Math.max(-1, ...existing.map(chapter => chapter.ordre)) + 1;
      for (const chapter of scheduledChapters) {
        chapters++;
        if (existing.some(item => item.nom === chapter)) {
          await tx.chapter.updateMany({ where: { subjectId: record.id, nom: chapter, active: false }, data: { active: true } });
          continue;
        }
        await tx.chapter.create({ data: { subjectId: record.id, nom: chapter, ordre: ordre++ } });
      }
    });
  }
  return { subjects: catalogue.length, chapters };
}

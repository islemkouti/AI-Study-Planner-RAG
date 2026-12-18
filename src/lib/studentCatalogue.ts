import { QUIZ_AUDIENCES, quizAudienceCatalogue, quizAudienceLabel } from "@/lib/quizzes/audiences";

export function studentCatalogue() {
  return QUIZ_AUDIENCES.flatMap(audience => {
    const catalogue = quizAudienceCatalogue(audience.key);
    if (!catalogue) return [];
    const group = audience.key === "ingenieur:1" ? "Cycle ingénieur · 1re année · Génie informatique"
      : audience.profile === "ingenieur" ? `Cycle ingénieur · ${quizAudienceLabel(audience.key)}`
        : quizAudienceLabel(audience.key);
    return catalogue.subjects.map(subject => ({
      subject, chapters: (catalogue.chapters[subject.id] ?? []).map(chapter => chapter.name),
      group, audienceKey: audience.key,
    }));
  });
}

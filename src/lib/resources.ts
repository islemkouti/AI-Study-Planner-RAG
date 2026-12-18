import type { Prisma } from "@prisma/client";
import type { readSession } from "@/lib/auth";
import { hasStudyLevel, subjectsForProfile, type StudyLevel } from "@/lib/studyProfiles";
import type { ResourceItem } from "@/lib/resourceTypes";

export const resourceSelect = {
  id: true, titre: true, type: true, tailleOctets: true, mimeType: true,
  createdAt: true, resume: true, subjectId: true, chapterId: true,
  subject: { select: { nom: true, slug: true } },
  chapter: { select: { nom: true } },
} satisfies Prisma.ResourceSelect;

export function serializeResource(resource: Prisma.ResourceGetPayload<{ select: typeof resourceSelect }>): ResourceItem {
  return {
    id: resource.id, titre: resource.titre, type: resource.type,
    taille: resource.tailleOctets === null ? null : Number(resource.tailleOctets),
    mimeType: resource.mimeType, createdAt: resource.createdAt.toISOString(), resume: resource.resume,
    sujet: resource.subject?.nom ?? null, slug: resource.subject?.slug ?? null,
    chapitre: resource.chapter?.nom ?? null,
    subjectId: resource.subjectId, chapterId: resource.chapterId,
  };
}

export function studentResources(user: NonNullable<Awaited<ReturnType<typeof readSession>>>): Prisma.ResourceWhereInput {
  if (!hasStudyLevel(user)) return { id: { in: [] } };
  return curriculumResources(user, user.id);
}

export function curriculumResources(profile: StudyLevel, studentId?: number): Prisma.ResourceWhereInput {
  const slugs = subjectsForProfile(profile.studyProfile ?? null, profile.studyYear, profile.bacTrack, profile.specialty).map(subject => subject.id);
  return {
    active: true,
    OR: [
      { subjectId: null },
      { subject: { active: true, slug: { in: slugs } } },
      ...(studentId === undefined ? [] : [{ subject: { active: true, slug: { startsWith: "custom-" }, enrollments: { some: { userId: studentId } } } }]),
    ],
  };
}

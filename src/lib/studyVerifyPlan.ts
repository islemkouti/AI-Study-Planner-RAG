import type { Prisma } from "@prisma/client";

export const generatedSessionFilter: Prisma.StudySessionWhereInput = {
  OR: [{ notes: null }, { NOT: { notes: { startsWith: '{"origin":"studyverify",' } } }],
};

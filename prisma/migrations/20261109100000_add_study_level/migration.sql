ALTER TABLE "User" ADD COLUMN "studyYear" INTEGER;
ALTER TABLE "User" ADD COLUMN "bacObtained" BOOLEAN;
ALTER TABLE "User" ADD CONSTRAINT "User_studyYear_check" CHECK ("studyYear" BETWEEN 1 AND 3);
ALTER TABLE "User" ADD CONSTRAINT "User_study_level_check" CHECK (
  ("studyProfile" = 'ingenieur' AND "bacObtained" IS NULL)
  OR ("studyProfile" = 'bac' AND "studyYear" IS NULL)
  OR ("studyProfile" IS NULL AND "studyYear" IS NULL AND "bacObtained" IS NULL)
);

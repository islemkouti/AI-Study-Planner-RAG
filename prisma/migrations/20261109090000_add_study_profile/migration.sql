ALTER TABLE "User" ADD COLUMN "studyProfile" TEXT;
ALTER TABLE "User" ADD CONSTRAINT "User_studyProfile_check" CHECK ("studyProfile" IN ('bac', 'ingenieur'));

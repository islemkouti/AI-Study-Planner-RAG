ALTER TABLE "Quiz" ADD COLUMN "audienceKey" TEXT, ADD COLUMN "generatedForId" INTEGER;
ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_generatedForId_fkey" FOREIGN KEY ("generatedForId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX "Quiz_audienceKey_generatedForId_idx" ON "Quiz"("audienceKey", "generatedForId");
CREATE UNIQUE INDEX "Quiz_generatedForId_chapterId_audienceKey_key" ON "Quiz"("generatedForId", "chapterId", "audienceKey");

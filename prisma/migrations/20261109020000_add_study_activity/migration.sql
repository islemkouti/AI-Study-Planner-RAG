CREATE TABLE "StudyActivity" (
  "id" SERIAL NOT NULL,
  "userId" INTEGER NOT NULL,
  "kind" TEXT NOT NULL,
  "sourceKey" TEXT NOT NULL,
  "subjectSlug" TEXT NOT NULL,
  "chapterName" TEXT,
  "score" INTEGER,
  "points" INTEGER NOT NULL DEFAULT 0,
  "durationMinutes" INTEGER NOT NULL DEFAULT 0,
  "completedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StudyActivity_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "StudyActivity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "StudyActivity_userId_sourceKey_key" ON "StudyActivity"("userId", "sourceKey");
CREATE INDEX "StudyActivity_userId_completedAt_idx" ON "StudyActivity"("userId", "completedAt");

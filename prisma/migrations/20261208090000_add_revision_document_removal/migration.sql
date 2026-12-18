CREATE TABLE "RevisionDocumentRemoval" (
    "key" TEXT NOT NULL,
    "removedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RevisionDocumentRemoval_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "StudentMessage" (
    "id" SERIAL NOT NULL,
    "senderId" INTEGER NOT NULL,
    "recipientId" INTEGER NOT NULL,
    "contenu" TEXT NOT NULL,
    "readAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StudentMessage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StudentMessage_recipientId_readAt_createdAt_idx" ON "StudentMessage"("recipientId", "readAt", "createdAt");
CREATE INDEX "StudentMessage_senderId_recipientId_createdAt_idx" ON "StudentMessage"("senderId", "recipientId", "createdAt");

ALTER TABLE "StudentMessage" ADD CONSTRAINT "StudentMessage_senderId_fkey"
  FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StudentMessage" ADD CONSTRAINT "StudentMessage_recipientId_fkey"
  FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

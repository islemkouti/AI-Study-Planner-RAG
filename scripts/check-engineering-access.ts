import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { ENGINEERING_SPECIALTIES } from "../src/lib/engineeringSpecialties";

// Uses one disposable account created by this script; never modifies existing accounts.
async function main() {
  const prisma = new PrismaClient();
  let testId: number | undefined;
  try {
    const token = randomBytes(32).toString("hex");
    const user = await prisma.user.create({ data: { nom: "Curriculum integration test", email: `curriculum-${token.slice(0, 16)}@example.invalid`, motDePasse: "not-a-login-password" } });
    testId = user.id;
    await prisma.session.create({ data: { userId: user.id, id: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 600_000) } });
    const headers = { Cookie: `session=${token}`, "Content-Type": "application/json" };
    for (const year of [2, 3]) {
      const missing = await fetch("http://localhost:3000/api/student/profile", { method: "POST", headers, body: JSON.stringify({ profile: "ingenieur", studyYear: year }) });
      assert.equal(missing.status, 400);
      for (const specialty of ENGINEERING_SPECIALTIES) {
        const response = await fetch("http://localhost:3000/api/student/profile", { method: "POST", headers, body: JSON.stringify({ profile: "ingenieur", studyYear: year, specialty: specialty.id }) });
        assert.equal(response.status, 200, await response.text());
        const me = await fetch("http://localhost:3000/api/auth/me", { headers }).then(response => response.json());
        assert.equal(me.user.studyYear, year);
        assert.equal(me.user.specialty, specialty.id);
        const orientation = await fetch("http://localhost:3000/api/student/orientation", { method: "POST", headers, body: "{}" });
        assert.equal(orientation.status, 403, "Questionnaire must be bypassed for years 2 and 3");
        const progress = await fetch("http://localhost:3000/api/student/progress", { headers });
        assert.equal(progress.status, 200);
        console.log(`Saved and reloaded year ${year}, ${specialty.id}; direct access verified`);
      }
    }
  } finally {
    if (testId !== undefined) await prisma.user.delete({ where: { id: testId } });
    await prisma.$disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });

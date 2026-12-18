import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Crée (ou met à jour) le compte administrateur.
// Définir ADMIN_EMAIL et ADMIN_PASSWORD dans .env — ne jamais les écrire dans le code.
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) {
    throw new Error("ADMIN_EMAIL et ADMIN_PASSWORD (8 caractères min.) sont requis dans .env");
  }
  const motDePasse = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    update: { motDePasse, role: "ADMIN", actif: true },
    create: { nom: "Administrateur", email, motDePasse, role: "ADMIN" },
  });
  console.log("Admin prêt :", email);
}

main().finally(() => prisma.$disconnect());

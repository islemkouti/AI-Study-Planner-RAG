import "dotenv/config";
import { syncStudyCatalogue } from "../src/lib/syncStudyCatalogue";
import { prisma } from "../src/lib/prisma";

syncStudyCatalogue()
  .then(result => console.log(`Catalogue synchronisé : ${result.subjects} matières, ${result.chapters} chapitres.`))
  .catch(error => { console.error(error); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());

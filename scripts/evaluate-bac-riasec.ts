import { readFile } from "node:fs/promises";
import { join } from "node:path";
import catalogue from "../src/lib/bac-orientation.json";
import { BAC_TRACKS, isBacTrack } from "../src/lib/bacTracks";
import { eligibleBacProgrammes, hasBacProgrammesInDomain, rankBacDomains, validBacRiasecPreference } from "../src/lib/bacRiasec";
import { validRiasecRatings } from "../src/lib/riasecQuestions";

async function main() {
  const path = process.argv[2] ?? join("data", "onet", "reponses_bac.jsonl");
  const contents = await readFile(path, "utf8").catch(error => {
    if (error.code === "ENOENT" && !process.argv[2]) return "";
    throw error;
  });
  const sections = BAC_TRACKS.map(track => ({
    ...track,
    programmes: eligibleBacProgrammes(catalogue.programmes, track.id),
    responses: 0,
    undecided: 0,
    outsideCatalogue: 0,
    first: 0,
    topThree: 0,
  }));

  for (const [index, line] of contents.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    try {
      const row = JSON.parse(line);
      if (!isBacTrack(row?.track) || !validRiasecRatings(row.ratings) || !validBacRiasecPreference(row.preference)) {
        throw new Error();
      }
      const section = sections.find(item => item.id === row.track)!;
      section.responses++;
      if (row.preference === "indecis") {
        section.undecided++;
        continue;
      }
      // Compare the declared domain only where the section has a matching programme.
      if (!hasBacProgrammesInDomain(section.programmes, row.preference)) {
        section.outsideCatalogue++;
        continue;
      }
      const domains = rankBacDomains(section.programmes, row.ratings);
      const rank = domains.findIndex(domain => domain.id === row.preference);
      if (rank === 0) section.first++;
      if (rank >= 0 && rank < 3) section.topThree++;
    } catch {
      throw new Error(`Réponse invalide à la ligne ${index + 1}.`);
    }
  }

  if (sections.every(section => section.responses === 0)) {
    console.log("Aucune contribution bac disponible.");
    return;
  }
  console.table(sections.map(section => {
    const evaluated = section.responses - section.undecided - section.outsideCatalogue;
    return {
      Section: section.name,
      Réponses: section.responses,
      "Indécis": section.undecided,
      "Hors catalogue": section.outsideCatalogue,
      "Accord Top 1": evaluated ? `${section.first}/${evaluated}` : "—",
      "Accord Top 3": evaluated ? `${section.topThree}/${evaluated}` : "—",
    };
  }));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

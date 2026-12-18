import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Explorer from "../src/components/pages/BacOrientationExplorer";
import { BAC_TRACKS, latestAdmission, validBacAverage, validBacScore } from "../src/lib/bacTracks";
import catalogue from "../src/lib/bac-orientation.json";
import { hasStudyLevel, canOrient } from "../src/lib/studyProfiles";
import { bacInterestActivities, bacInterests, eligibleBacProgrammes, rankBacDomains } from "../src/lib/bacRiasec";

for (const track of BAC_TRACKS) {
  const html = renderToStaticMarkup(<Explorer track={track.id} />);
  if (!html.includes("2026") || !html.includes("<article") || !html.includes("spécialités")) throw Error(track.id);
  if (!html.includes("Voir les domaines recommandés")) throw Error(`RIASEC missing: ${track.id}`);
  const activities = bacInterestActivities[track.id];
  if (activities.length !== bacInterests.length || activities.some(activity => !html.includes(activity))) {
    throw Error(`Section-specific RIASEC activities missing: ${track.id}`);
  }
  const otherSection = BAC_TRACKS.find(section => section.id !== track.id)!;
  if (html.includes(bacInterestActivities[otherSection.id][0])) throw Error(`Wrong RIASEC activities: ${track.id}`);
  const available = eligibleBacProgrammes(catalogue.programmes, track.id, 400);
  const recommendations = rankBacDomains(available, [3, 6, 2, 2, 2, 6]);
  if (!recommendations.length || recommendations.some(domain => domain.programmes.some(programme => !available.includes(programme)))) {
    throw Error(`RIASEC ranking outside section or score: ${track.id}`);
  }
  if (!hasStudyLevel({ studyProfile: "bac", bacObtained: false, bacTrack: track.id })) throw Error(`Profile: ${track.id}`);
  console.log(`${track.id}: render and profile OK`);
}
if (hasStudyLevel({ studyProfile: "bac", bacObtained: false })) throw Error("Missing track accepted");
if (canOrient({ studyProfile: "bac", bacObtained: false })) throw Error("Preparation incorrectly enters specialty test");
if (!canOrient({ studyProfile: "bac", bacObtained: true })) throw Error("Bac obtained flow changed");
if (hasStudyLevel({ studyProfile: "bac", bacObtained: true, bacTrack: "technique" })) throw Error("Missing results accepted");
if (!hasStudyLevel({ studyProfile: "bac", bacObtained: true, bacTrack: "technique", bacAverage: 14, bacScore: 150 })) throw Error("Valid results rejected");
for (const value of [null, "14", NaN, Infinity, 9, 21]) if (validBacAverage(value)) throw Error("Invalid average accepted");
for (const value of [null, "150", NaN, Infinity, 0, -1, 401]) if (validBacScore(value)) throw Error("Invalid score accepted");
if (latestAdmission({ "2026": null, "2025": 140 })?.year !== 2025) throw Error("Historical fallback failed");
if (latestAdmission({ "2026": null }) !== null) throw Error("Missing score replaced");
for (const track of BAC_TRACKS) {
  const eligible = catalogue.programmes.filter(p => {
    const scores = (p.tracks as Partial<Record<string, Record<string, number | null>>>)[track.id];
    return scores && latestAdmission(scores)?.score !== undefined;
  });
  const candidate = eligible[0];
  const threshold = latestAdmission((candidate.tracks as Record<string, Record<string, number | null>>)[track.id])!.score;
  const atThreshold = renderToStaticMarkup(<Explorer track={track.id} score={threshold} average={14} />);
  if (!atThreshold.includes("Écart avec votre score")) throw Error(`Boundary score failed: ${track.id}`);
  const empty = renderToStaticMarkup(<Explorer track={track.id} score={1} average={10} />);
  if (empty.includes("<article") || !empty.includes("Aucune formation")) throw Error(`Low score failed: ${track.id}`);
  if (rankBacDomains(eligibleBacProgrammes(catalogue.programmes, track.id, 1), [3, 6, 2, 2, 2, 6]).length) {
    throw Error(`RIASEC returned programmes below the lowest score: ${track.id}`);
  }
}
const technique = eligibleBacProgrammes(catalogue.programmes, "technique");
const first = (ratings: number[]) => rankBacDomains(technique, ratings)[0]?.id;
if (first([3, 6, 2, 2, 2, 6]) !== "computing" || first([6, 5, 2, 1, 2, 5]) !== "engineering" || first([0, 1, 1, 1, 1, 1])) {
  throw Error("RIASEC did not distinguish profiles or reject invalid answers");
}
if (rankBacDomains(technique, [4, 4, 4, 4, 4, 4]).length) {
  throw Error("Equal interests produced an arbitrary recommendation");
}
const [creative] = rankBacDomains(eligibleBacProgrammes(catalogue.programmes, "lettres"), [2, 2, 7, 2, 2, 2]);
if (creative?.id !== "arts" || !creative.sharedInterests.includes("Créer et s’exprimer") || !creative.activity.includes("affiche")) {
  throw Error("The creative recommendation does not explain the student's stated interest");
}
console.log("Bac: validation, historical thresholds and RIASEC recommendations across six tracks OK");

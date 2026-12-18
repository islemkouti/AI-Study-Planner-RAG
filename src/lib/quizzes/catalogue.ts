import { BAC_QUIZ_TOPICS } from "./bacQuestions";
import { COMMON_QUIZ_TOPICS } from "./commonQuestions";
import { ENGINEERING_QUIZ_TOPICS } from "./engineeringQuestions";
import { FIRST_YEAR_QUIZ_TOPICS } from "../firstYearCurriculum";
import { additionalFirstYearQuestions } from "./firstYearReviewQuestions";
import type { PracticeQuestion, PracticeQuiz, RawQuestion, TopicBank } from "./types";

const topics: TopicBank = { ...COMMON_QUIZ_TOPICS, ...BAC_QUIZ_TOPICS, ...ENGINEERING_QUIZ_TOPICS, ...FIRST_YEAR_QUIZ_TOPICS };
const aliases: Record<string, string> = {
  "Algorithmique de base": "Algorithmique et programmation", Programmation: "Algorithmique et programmation", "Structures de données": "Tableaux et chaînes",
  "Analyse réelle": "Limites et continuité", Intégrales: "Primitives et calcul intégral", Ondes: "Ondes et propagation", Électricité: "Dipôles RC et RL", Mécanique: "Oscillations mécaniques",
  "Architecture en couches": "Architecture et dépendances", Modularité: "Architecture et dépendances", "Tests et qualité": "Tests unitaires",
  "La liberté": "Liberté, justice et État", "La justice": "Liberté, justice et État", "La vérité": "Science, vérité et technique",
};
topics["SQL avancé"] = [
  ["Quelle clause filtre des groupes après agrégation ?", "HAVING", "WHERE appliqué aux groupes après calcul", "ORDER BY seul", "WHERE filtre les lignes avant regroupement ; HAVING filtre les groupes obtenus."],
  ["Pour conserver tous les clients, même sans commande, quelle jointure utiliser depuis Client ?", "LEFT JOIN Commande", "INNER JOIN Commande dans tous les cas", "CROSS JOIN sans condition pour compter les ventes", "Une jointure externe gauche conserve les lignes de Client sans correspondance et complète les colonnes droites avec NULL."],
];
topics["Géologie"] = [
  ["Une limite divergente de plaques correspond principalement à…", "Un écartement relatif des plaques", "Un rapprochement dans tous les cas", "Une absence de mouvement relatif", "La divergence décrit un mouvement relatif d’écartement."],
  ["Pourquoi confronter plusieurs indices pour reconstituer un événement géologique ?", "Pour vérifier la cohérence de l’interprétation", "Pour choisir uniquement l’indice préféré", "Pour éliminer toute incertitude par simple affirmation", "La reconstitution repose sur des observations compatibles et leurs limites."],
];

export const QUIZ_BANK_VERSION = "practice-v1";
export function rawQuestionsForChapter(chapter: string, firstYear = false): RawQuestion[] {
  const original = topics[aliases[chapter] ?? chapter] ?? [];
  return firstYear ? [...original, ...additionalFirstYearQuestions(chapter)].slice(0, REVISION_QUESTION_COUNT) : original;
}
export const REVISION_QUESTION_COUNT = 10;

export function chapterQuestions(subjectId: string, chapter: string, firstYear = false): PracticeQuestion[] {
  return rawQuestionsForChapter(chapter, firstYear).map(([question, answer, wrong1, wrong2, explanation], index) => {
    // Stable answer positions; client and server reconstruct the same ordered quiz.
    const offset = (index + [...chapter].reduce((sum, char) => sum + char.charCodeAt(0), 0)) % 3;
    const original = [answer, wrong1, wrong2];
    const options = [...original.slice(offset), ...original.slice(0, offset)];
    return { id: `${subjectId}:${chapter}:${index + 1}`, question, options, correct: options.indexOf(answer), explanation,
      hint: index === 0 ? `Identifiez la notion essentielle du chapitre « ${chapter} ». Écartez les propositions qui en changent la définition.` : `Reprenez la méthode du chapitre « ${chapter} » et vérifiez chaque étape ou hypothèse du cas proposé.`,
      difficulty: index === 0 ? "Compréhension" : "Application" };
  });
}
export function buildPracticeQuiz(subject: { id: string; name: string } | undefined, chapterNames: string[], chapter = "all", firstYear = false): PracticeQuiz {
  const empty: PracticeQuiz = { id: "", subjectId: "", subjectName: "", chapter, questions: [], chapters: [] };
  if (!subject || (chapter !== "all" && !chapterNames.includes(chapter))) return empty;
  const chosen = chapter === "all" ? chapterNames : [chapter];
  const banks = chosen.map(name => chapterQuestions(subject.id, name, firstYear).map(question => ({ question, name })));
  const entries = firstYear && chapter === "all"
    ? Array.from({ length: REVISION_QUESTION_COUNT }, (_, index) => banks.flatMap(bank => bank[index] ?? [])).flat().slice(0, REVISION_QUESTION_COUNT)
    : banks.flat();
  return { id: `${firstYear ? "practice-v2" : QUIZ_BANK_VERSION}:${subject.id}:${chapter}`, subjectId: subject.id, subjectName: subject.name, chapter,
    questions: entries.map(entry => entry.question), chapters: entries.map(entry => entry.name) };
}

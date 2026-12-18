import { latestAdmission, type BacTrack } from "./bacTracks";

import { centerRiasecProfile, validRiasecRatings } from "./riasecQuestions";

export const bacInterests = [
  "Fabriquer et manipuler",
  "Comprendre et analyser",
  "Créer et s’exprimer",
  "Aider et transmettre",
  "Prendre des initiatives",
  "Organiser et vérifier",
] as const;

// Keep the questions in realistic, investigative, artistic, social,
// enterprising and conventional order for every section.
export const bacInterestActivities = {
  technique: [
    "Monter un circuit électrique",
    "Trouver la cause d’une panne mécanique",
    "Dessiner le boîtier d’un appareil",
    "Apprendre à un camarade à lire un schéma électrique",
    "Défendre un prototype devant l’atelier",
    "Contrôler les dimensions d’une pièce",
  ],
  mathematiques: [
    "Construire un solide à partir de son patron",
    "Comparer deux démonstrations d’un même résultat",
    "Créer une mosaïque à partir de symétries",
    "Expliquer une notion de probabilités à un camarade",
    "Organiser un concours d’énigmes mathématiques",
    "Vérifier les étapes d’un calcul statistique",
  ],
  lettres: [
    "Assembler et relier un recueil de textes",
    "Comparer le point de vue de deux auteurs",
    "Adapter une nouvelle pour le théâtre",
    "Aider un camarade à préparer une lecture à voix haute",
    "Défendre le choix d’un roman pour le club de lecture",
    "Vérifier les citations d’un commentaire littéraire",
  ],
  "sciences-experimentales": [
    "Préparer une lame pour l’observer au microscope",
    "Étudier l’effet de la lumière sur la croissance d’une plante",
    "Illustrer les étapes de la division cellulaire",
    "Montrer à un camarade comment régler un microscope",
    "Monter une équipe pour une expo-sciences",
    "Étiqueter les échantillons d’une expérience",
  ],
  informatique: [
    "Assembler les composants d’un ordinateur",
    "Chercher la cause d’un bug dans un programme",
    "Dessiner l’interface d’un jeu",
    "Aider un camarade à écrire son premier programme",
    "Présenter une idée d’application à une équipe",
    "Repérer les doublons dans un fichier de données",
  ],
  sport: [
    "Installer et tester un parcours d’agilité",
    "Comparer sa récupération après deux séances",
    "Composer un enchaînement de gymnastique",
    "Aider un coéquipier à améliorer son geste",
    "Réunir des équipes pour un tournoi",
    "Suivre ses chronos dans un carnet d’entraînement",
  ],
} satisfies Record<BacTrack, [string, string, string, string, string, string]>;

export type BacProgramme = {
  code: string;
  name: string;
  institution: string;
  tracks: Partial<Record<BacTrack, Record<string, number | null>>>;
};

// Each vector is the O*NET interest profile of the reference occupation in
// data/onet/processed/occupation_interests.csv, in RIASEC order.
const domains = [
  { id: "sport", name: "Sport", pattern: /رياضة|رياضي|البدنية/, profile: [4.25, 2.15, 2.43, 5.31, 5.15, 3.45] }, // 27-2022.00
  { id: "health", name: "Santé", pattern: /(?:^| )الطب(?: |$)|طب الأسنان|الطبي(?:ة|$| )|صيدلة|الصحة|الصحي|تمريض|توليد|العلاج|الأسنان|الإنعاش|النطق|علوم البصر|آلات السمع/, profile: [3.46, 4.71, 1.34, 5.57, 2.38, 4.75] }, // 29-1141.00
  { id: "law", name: "Droit", pattern: /قانون|القضائ/, profile: [1.12, 4.38, 2.40, 3.48, 5.51, 4.59] }, // 23-1011.00
  { id: "arts", name: "Arts, design et médias", pattern: /الفنون|فنون|تصميم (?:الفضاء|الصورة|المنتوج)|موسيقى|السينما|المسرح|السمعي البصري|الصحافة|تاريخ الفن|الميديا/, profile: [3.38, 2.86, 7, 2.16, 3.43, 3.92] }, // 27-1024.00
  { id: "computing", name: "Informatique", pattern: /إعلامية|الإعلامية|المعلوماتية|تكنولوجيات المعلومات|البرمجيات|تحليل البيانات/, profile: [3.61, 6.05, 2.37, 1.81, 1.87, 5.62] }, // 15-1252.00
  { id: "agriculture", name: "Agriculture et environnement", pattern: /فلاح|بستنة|الموارد البيولوجية|البيئة|المساحات الخضراء/, profile: [6.43, 6.71, 2.11, 1.67, 1.71, 3.41] }, // 19-1013.00
  { id: "engineering", name: "Ingénierie et technologies industrielles", pattern: /هندسة (?:الأساليب|النسيج|الصوت|تكنولوجيات الصناعات)|الهندسة (?:المدنية|الصناعية|اللوجستية|الحرارية|المائية)|ميكاترونيك|ميكانيك|إلكترونيك|كهرباء|تحضيرية - تكنولوجيا/, profile: [6.39, 5.12, 2.02, 1.22, 1.97, 4.83] }, // 17-2141.00
  { id: "business", name: "Gestion, économie et finance", pattern: /التصرف|الاقتصاد|المالي|المحاسبة|التسويق|الأعمال|التجارة/, profile: [1.14, 3.57, 1.08, 2.13, 3.87, 7] }, // 13-2011.00
  { id: "sciences", name: "Sciences", pattern: /الرياضيات|رياضيات|الفيزياء|فيزياء|الكيمياء|كيمياء|الأحياء|بيولوجيا|علوم الأرض|علوم الحياة|بيوتكنولوجيا|تحضيرية علمية/, profile: [5.67, 6.71, 1.52, 1.14, 1.6, 4.81] }, // 19-2031.00
  { id: "languages", name: "Langues et lettres", pattern: /الآداب|اللغات|الترجمة|العربية|الفرنسية|الأنقليزية|الإنجليزية|الإيطالية|الروسية|الصينية|الألمانية|الإسبانية/, profile: [2.11, 4.52, 4.06, 7, 2.52, 3.53] }, // 25-1124.00
  { id: "social", name: "Sciences humaines, éducation et travail social", pattern: /الإنسانية|الاجتماع|الاجتماعية|التربية|تاريخ|الجغرافيا|الفلسفة|البيداغوجية|النفس/, profile: [1.7, 3.32, 2.9, 6.85, 2.94, 3.57] }, // 21-1021.00
] as const;

const discoveryActivities: Record<(typeof domains)[number]["id"], string> = {
  sport: "Préparez une courte séance d’entraînement et expliquez à quoi sert chaque exercice.",
  health: "Consultez le programme d’une formation de santé et repérez les cours de sciences et les stages qui vous intéressent.",
  law: "Lisez un article de règlement et rédigez deux arguments sur son application à un cas concret.",
  arts: "Créez une affiche ou un court storyboard et expliquez vos choix à quelqu’un.",
  computing: "Créez une page web simple ou écrivez un programme qui trie des données.",
  agriculture: "Comparez les besoins en eau et en lumière de deux plantes et notez vos observations.",
  engineering: "Dessinez puis testez une maquette qui doit remplir une fonction précise.",
  business: "Préparez le budget d’un petit projet et comparez deux façons de l’organiser.",
  sciences: "Posez une hypothèse, imaginez une expérience et expliquez comment vous en interpréteriez les résultats.",
  languages: "Traduisez un court texte et comparez deux formulations possibles pour le même passage.",
  social: "Préparez une explication pour aider un camarade, puis demandez-lui ce qui l’a aidé à comprendre.",
};

export const bacRiasecDomains = domains.map(({ id, name }) => ({ id, name }));

export function validBacRiasecPreference(preference: unknown): preference is string {
  return preference === "indecis" || bacRiasecDomains.some(domain => domain.id === preference);
}

export function hasBacProgrammesInDomain(programmes: BacProgramme[], id: string) {
  const domain = domains.find(item => item.id === id);
  return !!domain && programmes.some(programme => domain.pattern.test(programme.name));
}

export function eligibleBacProgrammes(programmes: BacProgramme[], track: BacTrack, score?: number) {
  return programmes.filter(programme => {
    const scores = programme.tracks[track];
    if (!scores) return false;
    if (score === undefined) return true;
    const admission = latestAdmission(scores);
    return admission !== null && admission.score <= score;
  });
}

export function rankBacDomains(programmes: BacProgramme[], ratings: number[]) {
  if (!validRiasecRatings(ratings)) return [];
  const preferences = centerRiasecProfile(ratings);
  const norm = Math.hypot(...preferences);
  if (!norm) return [];
  return domains.map(({ id, name, pattern, profile }) => {
    const matches = programmes.filter(programme => pattern.test(programme.name));
    const centeredProfile = centerRiasecProfile(profile);
    const contributions = preferences.map((value, index) => value * centeredProfile[index]);
    const dotProduct = contributions.reduce((sum, value) => sum + value, 0);
    const sharedInterests = bacInterests.map((label, index) => ({ label, index, weight: contributions[index] }))
      .filter(({ index, weight }) => preferences[index] > 0 && weight > 0)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 2)
      .map(({ label }) => label);
    return { id, name, programmes: matches, similarity: dotProduct / (norm * Math.hypot(...centeredProfile)),
      sharedInterests, activity: discoveryActivities[id] };
  }).filter(domain => domain.programmes.length > 0 && domain.similarity > 0 && domain.sharedInterests.length > 0)
    .sort((a, b) => b.similarity - a.similarity || a.name.localeCompare(b.name, "fr"));
}

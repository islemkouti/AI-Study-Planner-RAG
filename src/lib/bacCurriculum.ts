import { SUBJECTS, type CHAPTERS } from "@/lib/data";
import { BAC_TRACKS, isBacTrack, type BacTrack } from "@/lib/bacTracks";
import type { Course } from "@/lib/courses";

// Editorial revision outlines, grouped by Tunisian fourth-year section.
// They are study aids, not a reproduction of the official textbooks.
export const BAC_CURRICULUM_SOURCES = [
  { name: "CNP : manuels de quatrième année", url: "https://cnp.com.tn/french/annee-actuelle/listeOff/4SE.htm" },
  { name: "Edunet : technologie, sciences techniques", url: "https://www.edunet.tn/ressources/pedagogie/programmes/nouveaux_programme2022/secondaire/Curriculum_technologie3eme_4eme.pdf" },
  { name: "Edunet : informatique au secondaire", url: "https://www.edunet.tn/ressources/pedagogie/programmes/nouveaux_programme2011/secondaire/info.pdf" },
];
type Lesson = readonly [name: string, summary: string, exercise: string];
type SubjectOutline = { name: string; group: "Spécialité" | "Matières générales" | "Pratique"; lessons: readonly Lesson[] };
const lesson = (name: string, summary: string, exercise: string): Lesson => [name, summary, exercise];
const maths: Lesson[] = [
  lesson("Suites numériques", "Une suite arithmétique vérifie u(n+1)=u(n)+r ; une suite géométrique vérifie u(n+1)=q×u(n). Étudier une suite consiste notamment à déterminer son sens de variation et sa limite.", "Pour u(0)=2 et u(n+1)=u(n)+3, calculer u(1), u(2), puis exprimer u(n)."),
  lesson("Limites et continuité", "Une limite décrit le comportement d’une fonction au voisinage d’un point ou à l’infini. La continuité en a impose que la limite en a soit égale à f(a).", "Calculer la limite de (2x+1)/x lorsque x tend vers +∞, en divisant par x."),
  lesson("Fonctions et dérivées", "Le signe de f′ permet de déterminer les variations de f sur un intervalle. L’équation de la tangente en a est y=f′(a)(x−a)+f(a).", "Pour f(x)=x²+3x+2, calculer f′(x), puis l’équation de la tangente en x=1."),
  lesson("Logarithme et exponentielle", "Pour x>0, (ln x)′=1/x. Sur R, (exp x)′=exp x. Ces deux fonctions sont réciproques.", "Résoudre exp(2x)=exp(6), puis ln(x)=0 en précisant le domaine."),
  lesson("Primitives et calcul intégral", "Si F′=f sur un intervalle, F est une primitive de f. L’intégrale de a à b d’une fonction continue f vaut F(b)−F(a).", "Déterminer une primitive de 2x, puis calculer son intégrale de 0 à 2."),
  lesson("Nombres complexes", "Un complexe s’écrit z=a+ib avec i²=−1. Son module vaut √(a²+b²) et son conjugué vaut a−ib.", "Calculer le module de 3+4i et le produit (3+4i)(3−4i)."),
  lesson("Probabilités", "Une probabilité est comprise entre 0 et 1. Si P(A)>0, la probabilité conditionnelle de B sachant A vaut P(A∩B)/P(A).", "Construire un arbre pour deux lancers indépendants d’une pièce équilibrée et calculer la probabilité de deux faces."),
];
const geometry = lesson("Géométrie dans l’espace", "Un vecteur normal permet d’écrire une équation cartésienne d’un plan. Le produit scalaire permet notamment de caractériser l’orthogonalité.", "Vérifier que A(1,0,0) appartient au plan x+y+z=1 et donner un vecteur normal à ce plan.");
const arithmetic = lesson("Arithmétique", "L’algorithme d’Euclide détermine le PGCD de deux entiers par divisions successives. Une congruence modulo n exprime une divisibilité par n.", "Calculer le PGCD de 84 et 30 par l’algorithme d’Euclide.");
const matrices = lesson("Matrices et systèmes linéaires", "Un système linéaire peut s’écrire AX=B. Les opérations sur les lignes permettent de résoudre le système en conservant ses solutions.", "Résoudre x+y=5 et 2x−y=1, puis vérifier les deux égalités.");
const physics: Lesson[] = [
  lesson("Dipôles RC et RL", "Un condensateur stocke de l’énergie électrique et une bobine de l’énergie magnétique. Les constantes de temps sont RC pour un circuit RC et L/R pour un circuit RL série.", "Calculer RC pour R=1 kΩ et C=100 µF, en convertissant les unités."),
  lesson("Oscillations électriques", "Un circuit RLC peut présenter des oscillations amorties. Dans le modèle LC idéal, la période propre vaut 2π√(LC).", "Expliquer qualitativement l’effet d’une résistance sur l’énergie et l’amplitude des oscillations."),
  lesson("Oscillations mécaniques", "Un oscillateur masse-ressort idéal vérifie m x″+k x=0. Sa période propre vaut 2π√(m/k).", "Décrire l’effet du doublement de la masse sur la période, à raideur constante."),
  lesson("Ondes et propagation", "Une onde transporte une perturbation. Pour une onde périodique, la célérité, la longueur d’onde et la fréquence vérifient v=λf.", "Déterminer la longueur d’onde d’une onde de fréquence 100 Hz et de célérité 20 m/s."),
  lesson("Cinétique et équilibre chimique", "La vitesse d’une transformation décrit l’évolution des quantités de matière. À l’équilibre, les transformations directe et inverse se compensent à l’échelle macroscopique.", "Lire sur une courbe d’avancement le temps de demi-réaction et l’avancement final."),
  lesson("Acides, bases et pH", "En solution aqueuse, le pH caractérise l’acidité. Dans le modèle d’une solution diluée, pH=−log10[H3O+], avec la concentration exprimée en mol/L.", "Calculer le pH pour [H3O+]=10⁻³ mol/L et identifier une solution acide à 25 °C."),
  lesson("Estérification et hydrolyse", "L’estérification met en jeu un acide carboxylique et un alcool pour former un ester et de l’eau. Cette transformation peut être limitée par un équilibre.", "Écrire les familles des réactifs et des produits, puis expliquer l’effet d’un excès de réactif."),
];
const svt: Lesson[] = [
  lesson("Reproduction humaine", "Les gamètes se forment dans les gonades. La fécondation réunit les patrimoines génétiques parentaux ; des régulations hormonales coordonnent la reproduction.", "Construire un schéma reliant hypothalamus, hypophyse et gonades avec les hormones étudiées."),
  lesson("Génétique", "La méiose sépare les chromosomes homologues puis les chromatides. Le brassage génétique et la fécondation contribuent à la diversité des descendants.", "Étudier un croisement monohybride en distinguant génotype, gamètes et phénotype."),
  lesson("Communication nerveuse", "Le message nerveux repose sur des variations du potentiel membranaire. À une synapse chimique, un neurotransmetteur assure la transmission entre cellules.", "Légender une synapse et remettre les étapes de transmission dans l’ordre."),
  lesson("Immunité", "L’immunité innée agit rapidement ; l’immunité adaptative mobilise notamment lymphocytes B et T et peut laisser une mémoire immunitaire.", "Comparer les réponses primaire et secondaire à partir d’un graphique de concentration d’anticorps."),
];
const philosophy: Lesson[] = [
  lesson("Le sujet : conscience et inconscient", "Une problématique philosophique interroge les présupposés d’une question. Distinguer conscience de soi et connaissance de soi permet d’examiner les limites du sujet.", "Formuler le problème posé par « Peut-on se connaître soi-même ? » et proposer deux arguments opposés."),
  lesson("Autrui, identité et différence", "L’identité personnelle se construit aussi dans les rapports à autrui. Il faut distinguer différence, opposition et exclusion pour discuter la reconnaissance.", "Définir identité et altérité, puis analyser un exemple de reconnaissance d’autrui."),
  lesson("Science, vérité et technique", "La validité d’une connaissance scientifique suppose des méthodes de justification. Une réussite technique ne suffit pas à trancher une question de valeur.", "Distinguer une affirmation scientifique, une opinion et un jugement moral à partir de trois exemples."),
  lesson("Liberté, justice et État", "Discuter la liberté demande de préciser ses rapports à la loi et à la responsabilité. Une loi positive et un principe de justice ne se confondent pas nécessairement.", "Construire une problématique et un plan argumenté sur le rapport entre obéir à la loi et être libre."),
];
const arabic: Lesson[] = [
  lesson("تحليل النص وفهمه", "يبدأ تحليل النص بتحديد موضوعه وأطروحته وبنيته. يجب أن يستند التأويل إلى شواهد واضحة من النص مع تفسير وظائفها.", "حدّد أطروحة نص من كتابك واستخرج حجّتين وشاهداً لكل منهما."),
  lesson("اللغة والبلاغة", "تساعد دراسة التركيب والصور البلاغية على تفسير المعنى. لا يكفي تسمية الصورة؛ بل ينبغي بيان أثرها في السياق.", "استخرج صورة بيانية من نصك واشرح العلاقة بين معناها وأثرها في المتلقّي."),
  lesson("الإنتاج الكتابي والحجاج", "يُبنى المقال على فهم المطلوب وصياغة إشكال وتنظيم حجج مدعومة بأمثلة. تربط الخاتمة بين النتائج والسؤال المطروح.", "اكتب مقدّمة وفقرة حجاجية وخاتمة لموضوع من مواضيع كتابك."),
];
const french: Lesson[] = [
  lesson("Compréhension et analyse du texte", "Une réponse de compréhension formule une idée, la justifie par un passage précis et explique le lien avec la question. Le procédé littéraire doit être relié à son effet.", "Choisir un texte du manuel, relever sa thèse et justifier une interprétation par deux citations brèves."),
  lesson("Langue et relations logiques", "Cause, conséquence, concession et but expriment des rapports différents. Le choix du connecteur et du mode verbal doit respecter le sens de la phrase.", "Exprimer la même opposition avec « bien que » puis « pourtant », en adaptant le mode verbal."),
  lesson("Essai argumentatif", "Un essai répond à une question par une progression d’arguments et d’exemples. Chaque paragraphe développe une idée et la rattache au problème posé.", "Rédiger un paragraphe sur le progrès technique avec un argument, un exemple et une transition."),
];
const english: Lesson[] = [
  lesson("Reading comprehension", "Identify the main idea, supporting details and the writer’s purpose. Justify inferences with evidence from the passage rather than outside knowledge.", "Read a textbook passage, give it a title and justify two answers with textual evidence."),
  lesson("Grammar and vocabulary", "Choose tenses from the time context. In the passive voice, use the appropriate form of be followed by a past participle; keep the original tense.", "Change « Scientists develop new tools » into the passive, then put both sentences in the past simple."),
  lesson("Writing : education, technology and society", "A clear paragraph has a topic sentence, supporting ideas and a conclusion. Link ideas using connectors that express the intended relationship.", "Write a short paragraph discussing one benefit and one limitation of distance learning."),
];
const computing: Lesson[] = [
  lesson("Algorithmique et programmation", "Un algorithme organise les étapes de résolution d’un problème. Les structures conditionnelles et répétitives doivent couvrir les cas attendus et terminer.", "Écrire un algorithme qui calcule la somme des entiers de 1 à n, puis le tester pour n=1 et n=5."),
  lesson("Tableaux et chaînes", "Un tableau regroupe des valeurs indexées. Un parcours doit respecter ses bornes ; une chaîne peut être traitée caractère par caractère.", "Compter les occurrences d’un caractère dans une chaîne et tester une chaîne vide."),
  lesson("Sous-programmes", "Une fonction renvoie un résultat ; les paramètres décrivent ses entrées. Décomposer un problème aide à isoler et vérifier chaque traitement.", "Écrire une fonction maximum de deux nombres et l’utiliser pour déterminer le maximum de trois nombres."),
];
const electrical: Lesson[] = [
  lesson("Analyse fonctionnelle et GRAFCET", "Un GRAFCET décrit des étapes, des transitions et leurs réceptivités. Une transition est franchie lorsque ses étapes amont sont actives et sa réceptivité vraie.", "Modéliser un cycle de sortie puis de rentrée d’un vérin en indiquant capteurs, actions et conditions de transition."),
  lesson("Logique combinatoire et séquentielle", "Un circuit combinatoire dépend des entrées actuelles ; un circuit séquentiel utilise aussi un état mémorisé. Une table de vérité aide à construire une fonction logique.", "Construire la table de vérité d’une commande autorisée si deux sécurités sont simultanément actives."),
  lesson("Acquisition et traitement des signaux", "Un capteur transforme une grandeur physique en signal exploitable. Le conditionnement adapte ce signal avant son traitement par la partie commande.", "Identifier capteur, grandeur mesurée et signal de sortie dans un système automatique du manuel."),
  lesson("Microcontrôleurs", "Un microcontrôleur lit des entrées et pilote des sorties selon un programme. L’affectation des broches et le chronogramme doivent respecter le fonctionnement attendu.", "Décrire un programme qui allume une sortie lorsque l’entrée d’un capteur est active et la désactive sinon."),
  lesson("Conversion et commande de l’énergie", "La chaîne d’énergie alimente, distribue et convertit l’énergie. Pour une charge continue, P=UI ; le rendement compare puissance utile et puissance absorbée.", "Calculer la puissance absorbée sous 24 V et 2 A, puis la puissance utile pour un rendement de 80 %."),
];
const mechanical: Lesson[] = [
  lesson("Lecture du dessin d’ensemble", "Un dessin d’ensemble décrit l’assemblage et les relations entre pièces. La nomenclature, les coupes et les repères permettent d’identifier leur fonction.", "Sur un dessin du manuel, repérer un arbre, un roulement et une liaison, puis expliquer leur rôle."),
  lesson("Liaisons et schéma cinématique", "Une liaison limite les mouvements relatifs entre deux solides. Un schéma cinématique simplifie le système pour analyser ses mobilités.", "Identifier les mouvements autorisés et bloqués d’une liaison pivot et d’une liaison glissière."),
  lesson("Transmission et transformation du mouvement", "Engrenages, poulies et mécanismes transmettent ou transforment un mouvement. Le rapport de transmission relie les vitesses d’entrée et de sortie.", "Pour deux engrenages extérieurs de 20 et 40 dents, déterminer le rapport des vitesses et le sens relatif de rotation."),
  lesson("Statique et résistance des matériaux", "Un solide à l’équilibre vérifie la nullité de la somme des forces et de la somme des moments. En traction simple, la contrainte normale moyenne vaut F/S.", "Calculer la contrainte moyenne pour F=1000 N et S=100 mm², puis exprimer le résultat en MPa."),
  lesson("Cotation et fabrication", "La cotation fonctionnelle relie les dimensions aux exigences d’assemblage. Un ajustement dépend des intervalles de tolérance des pièces associées.", "À partir des dimensions limites d’un arbre et d’un alésage, calculer les jeux minimal et maximal."),
];
const history: Lesson[] = [
  lesson("Les guerres mondiales et leurs conséquences", "L’analyse historique distingue causes, déroulement et conséquences. Une chronologie et la confrontation des documents aident à expliquer une rupture historique.", "Construire une chronologie des deux guerres mondiales et identifier leurs conséquences territoriales et politiques."),
  lesson("Relations internationales et décolonisation", "Après 1945, rivalités entre puissances et mouvements d’indépendance transforment les relations internationales. Un document doit être situé dans son contexte.", "Présenter la nature, la date, l’auteur et le contexte d’un document sur la décolonisation."),
  lesson("Le mouvement national tunisien", "Étudier le mouvement national tunisien suppose de relier organisations, revendications et étapes de la marche vers l’indépendance.", "Établir une chronologie argumentée de la lutte nationale tunisienne à partir des documents du manuel."),
];
const geography: Lesson[] = [
  lesson("Mondialisation et échanges", "Les flux de biens, capitaux et informations relient les territoires de manière inégale. Les cartes et indicateurs permettent d’identifier pôles et périphéries.", "Décrire une carte des échanges mondiaux en distinguant les principaux pôles et les flux."),
  lesson("Puissances et contrastes de développement", "Le développement ne se réduit pas à la production totale. Comparer des territoires demande plusieurs indicateurs et une attention aux écarts internes.", "Comparer PIB par habitant et IDH de deux pays à partir d’un tableau daté."),
  lesson("La Tunisie : population et économie", "La répartition de la population et des activités en Tunisie présente des contrastes territoriaux. Les ressources et infrastructures contribuent à les expliquer.", "Construire un croquis simple des principaux contrastes régionaux à partir des cartes du manuel."),
];
const eps: Lesson[] = [
  lesson("Préparation et pratique sportive", "Une séance s’organise autour d’un échauffement progressif, d’un objectif technique et d’un retour au calme. Les activités sont adaptées aux consignes de l’enseignant.", "Préparer une fiche de séance pour l’activité pratiquée en classe, avec les critères d’observation donnés par l’enseignant."),
];
const outline = (name: string, lessons: readonly Lesson[], group: SubjectOutline["group"] = "Spécialité"): SubjectOutline => ({ name, lessons, group });
const common: Record<string, SubjectOutline> = {
  philosophie: outline("Philosophie", philosophy, "Matières générales"),
  arabe: outline("Arabe", arabic, "Matières générales"),
  francais: outline("Français", french, "Matières générales"),
  anglais: outline("Anglais", english, "Matières générales"),
  informatique: outline("Informatique", computing, "Matières générales"),
  eps: outline("Éducation physique et sportive", eps, "Pratique"),
};
const general = ["philosophie", "arabe", "francais", "anglais"];
const keysByTrack: Record<BacTrack, string[]> = {
  technique: ["maths", "physique", "electrique", "mecanique", ...general, "informatique", "eps"],
  mathematiques: ["maths", "physique", "svt", ...general, "informatique", "eps"],
  "sciences-experimentales": ["svt", "physique", "maths", ...general, "informatique", "eps"],
  informatique: ["algo", "sti", "maths", "physique", ...general, "eps"],
  lettres: ["arabe", "philosophie", "histoire", "geographie", "pensee-islamique", "francais", "anglais", "maths", "informatique", "eps"],
  sport: ["biologie", "sport", "maths", "physique", ...general, "informatique"],
};
function outlines(track: BacTrack): Record<string, SubjectOutline> {
  const advancedMaths = track === "mathematiques";
  const literary = track === "lettres";
  const sports = track === "sport";
  const mathLessons = literary || sports ? [maths[0], maths[1], maths[2], maths[6]] : [...maths, ...(advancedMaths || track === "sciences-experimentales" || track === "technique" ? [geometry] : []), ...(advancedMaths ? [arithmetic, lesson("Transformations du plan", "Les isométries conservent les distances. Les similitudes multiplient les distances par un rapport constant ; les complexes permettent d’en étudier certaines écritures.", "Comparer les distances entre deux points avant et après une rotation de centre O.")] : []), ...(track === "informatique" ? [arithmetic, matrices] : [])];
  return {
    ...common,
    maths: outline("Mathématiques", mathLessons, literary || sports ? "Matières générales" : "Spécialité"),
    physique: outline("Sciences physiques (physique et chimie)", sports ? [physics[2], physics[3], physics[5]] : physics),
    svt: outline("Sciences de la vie et de la Terre", track === "mathematiques" ? svt.slice(0, 2) : svt),
    electrique: outline("Génie électrique", electrical), mecanique: outline("Génie mécanique", mechanical),
    algo: outline("Algorithmique et programmation", [...computing, lesson("Récursivité, tri et recherche", "Une fonction récursive doit atteindre un cas de base. Les algorithmes de tri organisent les données ; une recherche dichotomique exige un tableau trié.", "Tracer une recherche dichotomique de 7 dans [1,3,5,7,9], puis expliquer le rôle des bornes."), lesson("Fichiers et traitements", "Un fichier conserve des données au-delà de l’exécution du programme. Son traitement doit gérer ouverture, lecture ou écriture, fin de fichier et fermeture.", "Décrire un algorithme qui lit des nombres dans un fichier et calcule leur somme.")]),
    sti: outline("Systèmes et technologies de l’informatique", [lesson("Bases de données relationnelles", "Une table regroupe des enregistrements. La clé primaire identifie une ligne ; une clé étrangère référence une clé d’une autre table.", "Modéliser élèves, classes et inscriptions et identifier les clés et les relations."), lesson("Requêtes SQL", "SELECT extrait des colonnes ; WHERE filtre les lignes. Une jointure relie des tables selon une condition ; GROUP BY permet des regroupements.", "Écrire une requête qui liste les noms des élèves d’une classe donnée."), lesson("Développement web", "HTML structure une page, CSS définit sa présentation et JavaScript peut gérer ses interactions. Un formulaire doit vérifier ses entrées avant leur traitement.", "Créer un formulaire avec deux champs et expliquer les contrôles à effectuer avant son envoi.")]),
    histoire: outline("Histoire", history), geographie: outline("Géographie", geography),
    "pensee-islamique": outline("Pensée islamique", [lesson("العقل والاجتهاد", "ينبغي التمييز بين عرض موقف وتحليله ونقده. يُدرس الاجتهاد في علاقته بالنص والعقل ومقاصد التشريع وفق نصوص المقرر.", "حلّل نصاً من المقرر وحدّد إشكاله ومفاهيمه وحججه."), lesson("القيم والإنسان والمجتمع", "تُفهم القيم في علاقتها بمسؤولية الإنسان وبناء العلاقات الاجتماعية. يعتمد التحليل على المفاهيم والشواهد الواردة في نصوص الدرس.", "اكتب فقرة تشرح العلاقة بين المسؤولية والحرية مستنداً إلى نص من كتابك.")]),
    biologie: outline("Sciences biologiques", [...svt, lesson("Muscle et activité physique", "La contraction musculaire consomme de l’ATP. Le fonctionnement musculaire dépend notamment de l’apport de dioxygène, des substrats énergétiques et de la commande nerveuse.", "Interpréter une courbe de consommation de dioxygène au repos puis pendant un effort.")]),
    sport: outline("Sport : pratique et spécialité", [...eps, lesson("Technique et analyse de la performance", "L’analyse d’une performance distingue les dimensions technique, tactique et physique. Les critères d’évaluation dépendent de la spécialité sportive pratiquée.", "Décrire une réalisation dans votre spécialité et proposer deux critères observables pour l’améliorer.")], "Pratique"),
    ...(literary ? { arabe: outline("Arabe", [...arabic, lesson("دراسة النص الأدبي", "يُدرس النص الأدبي من خلال جنسه وبنائه وصوره وعلاقته بسياقه. تُقرأ الأعمال والمحاور المقررة في الكتاب دون تعويض النص الكامل بملخص.", "قارن بين مقطعين من الأعمال المقررة من حيث البناء والصورة والموقف.")]), philosophie: outline("Philosophie", [...philosophy, lesson("Art, beauté et expérience esthétique", "Un jugement esthétique interroge notre rapport à l’œuvre et à sa valeur. Il faut distinguer plaisir, goût et justification du jugement.", "Formuler le problème de l’universalité du jugement de goût et discuter un exemple d’œuvre.")]) } : {}),
  };
}
const palette = [SUBJECTS[1], SUBJECTS[3], SUBJECTS[2], SUBJECTS[4], SUBJECTS[0]];
export const BAC_SUBJECTS_BY_TRACK = Object.fromEntries(BAC_TRACKS.map(({ id: track }) => {
  const catalogue = outlines(track);
  return [track, keysByTrack[track].map((key, index) => ({ ...palette[index % palette.length], id: `bac-${track}-${key}`, name: catalogue[key].name, chapters: catalogue[key].lessons.length, group: catalogue[key].group, curriculumKey: key }))];
})) as Record<BacTrack, (typeof SUBJECTS[number] & { group: SubjectOutline["group"]; curriculumKey: string })[]>;
export const BAC_TRACK_CHAPTERS: typeof CHAPTERS = {};
export const BAC_COURSES: Course[] = [];
for (const { id: track } of BAC_TRACKS) {
  const catalogue = outlines(track);
  for (const subject of BAC_SUBJECTS_BY_TRACK[track]) {
    const lessons = catalogue[subject.curriculumKey].lessons;
    BAC_TRACK_CHAPTERS[subject.id] = lessons.map(([name]) => ({ name, progress: 0, sessions: 0, status: "non-evalue" }));
    lessons.forEach(([name, summary, exercise], index) => BAC_COURSES.push({ id: `${subject.id}-${index + 1}`, subjectId: subject.id, chapter: name, title: `${index + 1}. ${name}`, sections: [{ title: "Fiche de révision — notions essentielles", text: summary }, { title: "Application", text: exercise }] }));
  }
}
export function bacSubjects(track?: string | null) {
  return isBacTrack(track) ? BAC_SUBJECTS_BY_TRACK[track] : [];
}
export function bacChapters(track?: string | null) {
  return Object.fromEntries(bacSubjects(track).map(subject => [subject.id, BAC_TRACK_CHAPTERS[subject.id]]));
}

import { Code, Cpu, Database, Network, HelpCircle } from "lucide-react";
import type { OrientationQuestion } from "@/lib/engineeringSpecialties";

const fields = [
  { id: "genie-logiciel", icon: Code }, { id: "systemes-embarques", icon: Cpu },
  { id: "business-intelligence", icon: Database }, { id: "reseaux", icon: Network },
];
const scenario = (theme: string, question: string, context: string, choices: [string, string][]): OrientationQuestion => ({
  theme, question, context,
  options: [...choices.map(([label, detail], index) => ({ label, detail, specialty: fields[index].id, icon: fields[index].icon })),
    { label: "Je ne sais pas encore", detail: "Je préfère découvrir ces activités avant de me prononcer. Cette réponse ne favorise aucune spécialité.", specialty: "indecis", icon: HelpCircle }],
});

// Same number of choices for each field. Interests are distinct from academic ability.
export const ENGINEERING_ORIENTATION_QUESTIONS: OrientationQuestion[] = [
  scenario("Projet et motivation", "Votre équipe doit améliorer la vie sur le campus. Quelle mission choisiriez-vous ?",
    "Imaginez un projet de semestre. Choisissez le travail que vous aimeriez réellement réaliser, même si vous devez apprendre les outils.", [
    ["Créer une application de réservation de salles", "Comprendre les besoins des étudiants, programmer les fonctionnalités et vérifier les réservations simultanées."],
    ["Construire un dispositif de mesure d’occupation", "Relier un capteur à une carte, lire ses mesures et programmer l’allumage d’un indicateur."],
    ["Analyser l’utilisation des salles", "Nettoyer les historiques, calculer les taux d’occupation et créer un tableau de bord pour l’administration."],
    ["Améliorer la connexion entre les bâtiments", "Étudier la couverture, organiser les équipements et diagnostiquer les zones mal connectées."],
  ]),
  scenario("Diagnostic", "Un système de suivi de livraisons fonctionne mal. Quel problème auriez-vous envie d’investiguer ?",
    "Chaque difficulté est utile au projet. Pensez au type de raisonnement qui vous attire le plus.", [
    ["Des commandes sont enregistrées deux fois", "Reproduire le bug, suivre les appels du programme et écrire un test pour éviter son retour."],
    ["Le boîtier de suivi cesse de répondre", "Observer l’alimentation, les signaux du capteur et le programme exécuté sur la carte."],
    ["Les chiffres du rapport ne correspondent pas aux ventes", "Vérifier les données sources, les doublons et la définition de l’indicateur."],
    ["Les informations arrivent avec retard sur certains sites", "Examiner les liaisons, la latence et les échanges entre équipements pour localiser le blocage."],
  ]),
  scenario("Démarche de conception", "Au début d’un projet, quelle première étape vous semble la plus intéressante ?",
    "Vous disposez d’un besoin général mais pas encore de solution. Choisissez la démarche que vous voudriez approfondir.", [
    ["Décrire les utilisateurs et découper le logiciel", "Transformer les besoins en fonctionnalités, interfaces et modules faciles à faire évoluer."],
    ["Définir les entrées, sorties et contraintes physiques", "Préciser les capteurs, les délais de réaction, la mémoire et la consommation électrique."],
    ["Définir les décisions à éclairer et les données nécessaires", "Discuter avec le métier pour choisir des indicateurs fiables et identifier leurs sources."],
    ["Dessiner les interconnexions et les règles d’accès", "Choisir une organisation réseau, séparer les usages et prévoir les chemins de communication."],
  ]),
  scenario("Apprentissages", "Quel atelier accepteriez-vous de travailler plusieurs semaines pour progresser ?",
    "Il ne s’agit pas de choisir la matière où vous avez déjà la meilleure note. Pensez à l’effort que vous avez envie de fournir.", [
    ["Programmation, conception et tests", "Développer une API, organiser le code et tester des cas normaux et des erreurs."],
    ["Électronique et programmation proche du matériel", "Lire une documentation de composant, programmer en C et mesurer le comportement d’une carte."],
    ["SQL, modélisation et visualisation de données", "Relier des tables, construire un modèle d’analyse et expliquer les résultats d’un tableau de bord."],
    ["Protocoles, Linux et administration réseau", "Configurer des machines, comprendre TCP/IP et observer les paquets échangés."],
  ]),
  scenario("Contraintes", "Quelle contrainte technique vous donnerait le plus envie de chercher une solution ?",
    "Tous les métiers rencontrent des contraintes. Choisissez celle que vous aimeriez apprendre à maîtriser.", [
    ["Ajouter une fonctionnalité sans casser l’existant", "Faire évoluer les modules, garder un code compréhensible et vérifier les régressions."],
    ["Réagir à temps avec peu de mémoire et d’énergie", "Adapter le programme aux limites du processeur et vérifier le délai de réponse du dispositif."],
    ["Comparer correctement des données hétérogènes", "Harmoniser les dates, unités et définitions pour éviter une conclusion trompeuse."],
    ["Maintenir le service lorsqu’un lien tombe", "Prévoir des chemins de secours, surveiller les équipements et rétablir les communications."],
  ]),
  scenario("Vérification", "Comment préféreriez-vous vérifier qu’une solution est fiable ?",
    "Vous préparez une démonstration. Quelle activité de validation prendriez-vous en charge ?", [
    ["Automatiser des tests sur les fonctionnalités", "Vérifier les cas limites et simuler plusieurs usages pour repérer les erreurs du logiciel."],
    ["Mesurer la réponse du dispositif réel", "Comparer les signaux et les délais observés aux valeurs attendues sur la carte."],
    ["Recalculer les indicateurs depuis les données sources", "Vérifier les agrégations, les valeurs manquantes et la cohérence des résultats."],
    ["Tester les communications et les incidents", "Mesurer les débits, vérifier les accès et simuler une panne de liaison."],
  ]),
  scenario("Analyse et raisonnement", "Quel exercice vous ferait le plus facilement perdre la notion du temps ?",
    "Choisissez l’activité qui vous intrigue, sans chercher une réponse considérée comme plus prestigieuse.", [
    ["Comprendre pourquoi un algorithme se comporte mal", "Tracer son exécution, construire un exemple qui révèle le problème et améliorer la solution."],
    ["Comprendre pourquoi un capteur donne une mesure instable", "Relier les observations au montage, aux signaux et au traitement embarqué."],
    ["Comprendre pourquoi un indicateur évolue", "Segmenter les données, comparer les périodes et distinguer corrélation et explication possible."],
    ["Comprendre pourquoi deux machines ne communiquent pas", "Vérifier successivement adresses, routage, services et règles de filtrage."],
  ]),
  scenario("Collaboration", "Dans une équipe pluridisciplinaire, quelle responsabilité prendriez-vous volontiers ?",
    "Imaginez une répartition des tâches où chaque personne doit aussi expliquer ses choix aux autres.", [
    ["Faire le lien entre le besoin et le produit logiciel", "Clarifier une fonctionnalité avec les utilisateurs puis la développer avec les autres programmeurs."],
    ["Faire le lien entre le logiciel et le dispositif", "Échanger avec les électroniciens pour intégrer les composants et vérifier leur commande."],
    ["Faire le lien entre les données et les décideurs", "Préciser une question métier puis présenter les indicateurs avec leurs limites."],
    ["Faire le lien entre les applications et l’infrastructure", "Définir les besoins de communication et coordonner configuration, accès et exploitation."],
  ]),
  scenario("Environnement de travail", "Quel environnement de travaux pratiques vous attire le plus ?",
    "Les quatre domaines utilisent des ordinateurs. Ici, choisissez surtout ce que vous voudriez observer et manipuler.", [
    ["Un environnement de développement et un dépôt de code", "Écrire du code, relire les modifications de l’équipe et lancer des tests automatisés."],
    ["Une carte électronique et des instruments de mesure", "Flasher un programme, relier des composants et observer les signaux produits."],
    ["Une base de données et un outil de tableaux de bord", "Explorer des tables, préparer les données et rendre une analyse compréhensible."],
    ["Des machines virtuelles et un laboratoire réseau", "Configurer des services, relier des sous-réseaux et analyser les échanges."],
  ]),
  scenario("Qualité et responsabilité", "Quelle erreur voudriez-vous particulièrement apprendre à prévenir ?",
    "Il ne s’agit pas de juger quelle erreur est la plus grave, mais du type de risque sur lequel vous aimeriez travailler.", [
    ["Un défaut logiciel qui perturbe une opération utilisateur", "Mettre en place une validation des entrées, des tests et une gestion correcte des erreurs."],
    ["Un dispositif qui réagit incorrectement à un événement", "Prévoir les états de repli et vérifier les interactions entre matériel et programme."],
    ["Un indicateur trompeur utilisé pour prendre une décision", "Contrôler les sources, les règles de calcul et les limites de l’interprétation."],
    ["Un accès mal configuré ou une interruption réseau", "Séparer les accès, superviser l’infrastructure et vérifier les procédures de reprise."],
  ]),
  scenario("Persévérance", "Face à plusieurs essais infructueux, quel travail seriez-vous le plus disposé à poursuivre ?",
    "Projetez-vous dans une séance de travail exigeante : votre intérêt doit aussi résister aux difficultés du domaine.", [
    ["Reproduire puis corriger un bug difficile", "Réduire le cas d’échec, lire les traces et tester progressivement une correction."],
    ["Stabiliser un prototype matériel et logiciel", "Changer une hypothèse à la fois et comparer mesures réelles et comportement attendu."],
    ["Fiabiliser un jeu de données incomplet", "Documenter les anomalies, choisir des règles de traitement et contrôler leur effet sur les résultats."],
    ["Localiser une panne intermittente de communication", "Recouper journaux, captures et mesures sur plusieurs équipements."],
  ]),
  scenario("Projection", "Quel petit projet aimeriez-vous essayer avant de choisir votre spécialité ?",
    "Cette dernière réponse peut confirmer vos préférences ou révéler une seconde piste à explorer.", [
    ["Une application avec comptes utilisateurs et API", "Concevoir deux fonctionnalités, les programmer et ajouter des tests."],
    ["Un capteur connecté piloté par une carte", "Lire une mesure et déclencher une action en respectant une contrainte de temps."],
    ["Un tableau de bord à partir de données publiques", "Nettoyer un fichier, définir trois indicateurs et expliquer ce qu’ils permettent de décider."],
    ["Un réseau virtuel avec plusieurs sous-réseaux", "Configurer les échanges et les accès, puis diagnostiquer une panne volontaire."],
  ]),
];

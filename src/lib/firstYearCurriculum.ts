import { Code, Coffee, TrendingUp } from "lucide-react";
import { CHAPTERS, SUBJECTS, T } from "@/lib/data";
import type { Course } from "@/lib/courses";
import type { RawQuestion, TopicBank } from "@/lib/quizzes/types";

type Lesson = { name: string; exercise: RawQuestion };

const modules = [
  {
    id: "ing1-python", name: "Programmation en Python", icon: Code, color: T.green, bg: T.greenLight,
    lessons: [
      { name: "Types, conditions et boucles en Python", exercise: ["Qu’affiche list(range(2, 5)) ?", "[2, 3, 4]", "[2, 3, 4, 5]", "[1, 2, 3, 4]", "La borne de départ est incluse et la borne de fin est exclue."] },
      { name: "Listes et dictionnaires en Python", exercise: ["Quelle structure associe une note à un identifiant étudiant ?", "Un dictionnaire", "Un booléen", "Un entier", "Un dictionnaire représente des associations entre des clés et des valeurs."] },
      { name: "Fonctions et fichiers en Python", exercise: ["Quel avantage apporte with open(...) pour lire un fichier ?", "Le fichier est fermé à la sortie du bloc", "Les lignes sont automatiquement triées", "Le contenu devient une variable globale", "Le gestionnaire de contexte ferme le fichier même si la lecture échoue."] },
    ] satisfies Lesson[],
  },
  {
    id: "ing1-java", name: "Programmation orientée objet en Java", icon: Coffee, color: T.red, bg: T.redLight,
    lessons: [
      { name: "Classes, objets et constructeurs en Java", exercise: ["Quand un constructeur Java est-il exécuté ?", "Lors de la création d’un objet", "À chaque appel d’une méthode d’instance", "Lors de la déclaration de chaque variable", "Le constructeur initialise un nouvel objet, généralement créé avec new."] },
      { name: "Interfaces et polymorphisme en Java", exercise: ["Que peut référencer une variable de type List<String> ?", "Une instance d’ArrayList<String>", "Un tableau String[]", "Une instance de String", "ArrayList implémente l’interface List, ce qui autorise la référence via ce type."] },
      { name: "Collections et gestion des exceptions en Java", exercise: ["Quelle collection élimine les doublons selon l’égalité de ses éléments ?", "Set", "List", "Queue", "Un ensemble impose l’unicité des éléments selon le contrat de la collection."] },
    ] satisfies Lesson[],
  },
  {
    id: "ing1-ro", name: "Recherche opérationnelle et optimisation", icon: TrendingUp, color: T.purple, bg: T.purpleLight,
    lessons: [
      { name: "Modélisation et programmation linéaire", exercise: ["Que garantit une solution réalisable ?", "Elle satisfait toutes les contraintes", "Elle maximise toujours le profit", "Elle utilise toutes les ressources", "La réalisabilité concerne les contraintes. L’optimalité compare les solutions réalisables selon l’objectif."] },
      { name: "Méthode du simplexe et interprétation des résultats", exercise: ["Une solution optimale est-elle toujours unique ?", "Non, plusieurs solutions peuvent avoir la même valeur optimale", "Oui, quel que soit le problème", "Oui, dès qu’il y a deux contraintes", "La fonction objectif peut atteindre la même valeur sur plusieurs points de l’ensemble réalisable."] },
      { name: "Problèmes de transport et d’affectation", exercise: ["Dans un problème de transport, que représente xᵢⱼ ?", "La quantité envoyée de la source i à la destination j", "Le coût fixe de la source i", "Le nombre total de destinations", "Les variables de décision représentent les quantités transportées, tandis que les coûts unitaires sont des données du modèle."] },
    ] satisfies Lesson[],
  },
];

const newChapters = Object.fromEntries(modules.map(module => [module.id, module.lessons.map(lesson => ({
  name: lesson.name, progress: 0, sessions: 0, status: "non-evalue" as const,
}))]));

export const FIRST_YEAR_CHAPTERS: typeof CHAPTERS = {
  ...Object.fromEntries(SUBJECTS.map(subject => [subject.id, CHAPTERS[subject.id]])),
  ...newChapters,
};

export const FIRST_YEAR_SUBJECTS = [
  ...SUBJECTS.map(subject => ({ ...subject, name: subject.id === "reseaux" ? "Réseaux informatiques" : subject.name, chapters: FIRST_YEAR_CHAPTERS[subject.id].length })),
  ...modules.map(({ id, name, icon, color, bg, lessons }) => ({
    id, name, icon, color, bg, chapters: lessons.length, progress: 0, nextSession: "Aucune séance planifiée",
  })),
];

const courseContent: Record<string, string> = {
  "Types, conditions et boucles en Python": "Utilisez int pour les entiers, float pour les nombres décimaux et bool pour les conditions. Avec if, elif et else, Python exécute le premier bloc dont la condition est vraie. Une boucle for parcourt une séquence, tandis que while continue tant que sa condition reste vraie. Avec range(début, fin, pas), le début est inclus et la fin est exclue.",
  "Listes et dictionnaires en Python": "Une liste garde les éléments dans l’ordre et les rend accessibles par indice à partir de zéro. Un dictionnaire associe chaque clé à une valeur. Utilisez append pour enrichir une liste, get pour lire une valeur avec un défaut et items pour parcourir les couples clé-valeur.",
  "Fonctions et fichiers en Python": "Une fonction reçoit des paramètres et utilise return pour transmettre un résultat à l’appelant. Pour traiter un fichier texte, ouvrez-le avec with open(...), parcourez ses lignes et convertissez les données après les avoir nettoyées. Gérez les conversions invalides avec une exception ciblée.",
  "Classes, objets et constructeurs en Java": "Une classe définit des champs et des méthodes. Un objet est une instance créée avec new, et son constructeur initialise son état. Encapsulez les champs avec private et vérifiez les contraintes avant toute modification. Le mot-clé this désigne l’objet sur lequel la méthode s’exécute.",
  "Interfaces et polymorphisme en Java": "Une interface décrit un contrat de méthodes. Une classe réalise ce contrat avec implements. Le polymorphisme permet d’utiliser différentes implémentations via un type commun. Lors d’un appel à une méthode d’instance redéfinie, Java sélectionne l’implémentation de l’objet réel.",
  "Collections et gestion des exceptions en Java": "List conserve l’ordre et accepte les doublons. Set assure l’unicité et Map associe des clés à des valeurs. Utilisez try et catch pour traiter une erreur prévisible, par exemple NumberFormatException lors d’une conversion. Suivez le contrat equals et hashCode pour les objets utilisés dans une collection de hachage.",
  "Modélisation et programmation linéaire": "Définissez d’abord les variables et leurs unités, puis écrivez la fonction objectif et les contraintes. Les variables sont souvent non négatives. Une solution réalisable satisfait toutes les contraintes. Parmi les solutions réalisables, l’optimum donne la meilleure valeur de la fonction objectif.",
  "Méthode du simplexe et interprétation des résultats": "Une variable d’écart transforme une contrainte de type ≤ en égalité et mesure la capacité inutilisée. Le simplexe change de base par pivots afin de progresser vers un optimum. Pour deux variables, le tracé de la région réalisable et l’évaluation de ses sommets permettent de contrôler un résultat.",
  "Problèmes de transport et d’affectation": "Dans un problème de transport, chaque variable représente une quantité entre une source et une destination. Les sommes par lignes respectent les capacités et les sommes par colonnes les demandes. Le coût total additionne les quantités multipliées par les coûts unitaires. Dans un problème d’affectation, les variables sont souvent binaires.",
};

export const FIRST_YEAR_COURSES: Course[] = modules.flatMap(module => module.lessons.map(({ name, exercise }, index) => ({
  id: `${module.id}-${index + 1}`, subjectId: module.id, chapter: name, title: name,
  sections: [
    { title: "Cours", text: courseContent[name] },
    { title: "Exemple corrigé", text: `${exercise[0]} ${exercise[1]}. ${exercise[4]}` },
  ],
})));

export const FIRST_YEAR_QUIZ_TOPICS: TopicBank = Object.fromEntries(
  modules.flatMap(module => module.lessons.map(lesson => [lesson.name, [lesson.exercise]]))
);

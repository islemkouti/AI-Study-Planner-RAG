import type { RevisionResource } from "./engineeringRevisionResources";

type Activity = [title: string, prompt: string, correction: string];
type SubjectPractice = { subjectId: string; lab: Activity; exam: Activity; reference: Activity };

const practice: SubjectPractice[] = [
  {
    subjectId: "reseaux",
    lab: ["Configurer deux sous-réseaux dans Filius", "Placez deux postes sur chacun des réseaux 192.168.10.0/24 et 192.168.20.0/24. Reliez les réseaux par un routeur. Vérifiez la communication entre deux postes du même réseau, puis entre les deux réseaux.", "Attribuez .1 à chaque interface du routeur dans son sous-réseau et configurez cette adresse comme passerelle des postes. Un poste doit joindre sa passerelle avant de tester le réseau distant."],
    exam: ["Examen blanc · Adressage et routage", "1. Pour 192.168.10.130/26, donnez l’adresse du réseau, l’adresse de diffusion et la plage d’hôtes. 2. Quelle route est choisie pour 10.4.5.2 parmi 10.4.0.0/16 et 10.4.5.0/24 ?", "1. Réseau .128, diffusion .191, hôtes .129 à .190. 2. Le préfixe /24 est le plus spécifique."],
    reference: ["Aide-mémoire · Taille des sous-réseaux IPv4", "Un bloc /24 contient 256 adresses, un /26 en contient 64, et un /28 en contient 16. Dans un sous-réseau classique, retirez les adresses de réseau et de diffusion pour obtenir la capacité en hôtes.", "Pour repérer un bloc /28, ses débuts dans le dernier octet sont 0, 16, 32, 48, etc."],
  },
  {
    subjectId: "maths",
    lab: ["Simuler des tirages et interpréter les fréquences", "Avec un tableur ou Python, simulez 200 lancers d’un dé équilibré. Calculez la fréquence d’obtention d’un 6 après 20, 50 et 200 lancers. Recommencez avec une nouvelle série.", "Comparez chaque fréquence à 1/6. Les écarts peuvent varier d’une série à l’autre. La convergence se lit sur de grands échantillons et ne garantit pas que chaque fréquence intermédiaire s’améliore."],
    exam: ["Examen blanc · Algèbre et analyse", "1. Résolvez x + y = 5 et 2x − y = 1. 2. Calculez l’intégrale de 3x² de 0 à 2. 3. Donnez la médiane de 1, 2, 4, 8 et 20.", "1. L’addition des équations donne 3x = 6, donc x = 2 et y = 3. 2. La primitive x³ donne 8. 3. La médiane est 4."],
    reference: ["Formulaire · Analyse et probabilités", "Calcul intégral : si F′ = f, intégrale de a à b = F(b) − F(a). Probabilité conditionnelle : P(A | B) = P(A ∩ B) / P(B) pour P(B) > 0. Série géométrique : somme a/(1−q) pour |q| < 1.", "Vérifiez l’hypothèse de chaque formule avant de l’appliquer."],
  },
  {
    subjectId: "algo",
    lab: ["Comparer recherche linéaire et recherche dichotomique", "Implémentez les deux recherches et comptez leurs comparaisons pour une valeur absente dans des tableaux triés de 32, 64 et 128 éléments. Vérifiez aussi les cas vide, premier et dernier élément.", "La recherche linéaire parcourt toutes les entrées si la valeur est absente. La dichotomie élimine environ la moitié des positions à chaque étape."],
    exam: ["Examen blanc · Complexité, récursion et graphes", "1. Comptez les itérations de deux boucles imbriquées parcourant chacune n valeurs. 2. Donnez le cas de base de la factorielle. 3. Quel parcours trouve un plus court chemin dans un graphe non pondéré ?", "1. n². 2. 0! = 1. 3. Le parcours en largeur, avec une file et le marquage des sommets visités."],
    reference: ["Aide-mémoire · Choisir une structure de données", "Pile : dernier entré, premier sorti. File : premier entré, premier sorti. Dictionnaire : accès par clé. Arbre de recherche : opérations ordonnées selon les clés.", "Pour un parcours en largeur, utilisez une file. Pour revenir sur les dernières actions, utilisez une pile."],
  },
  {
    subjectId: "systemes",
    lab: ["Mesurer l’effet d’un verrou sur un compteur partagé", "Dans un programme Java, lancez deux threads qui incrémentent le même compteur 100 000 fois chacun. Comparez plusieurs exécutions avec et sans protection de l’incrément par synchronized. Attendez la fin des deux threads avant d’afficher la valeur.", "Avec le même verrou autour de la lecture, de l’addition et de l’écriture, le résultat attendu est 200 000. Sans verrou, deux threads peuvent lire la même valeur et perdre une mise à jour."],
    exam: ["Examen blanc · Processus, mémoire et synchronisation", "1. Citez un état partagé entre threads d’un même processus et un état propre à chacun. 2. Que se passe-t-il si une page valide manque en mémoire physique ? 3. À quoi sert l’exclusion mutuelle ?", "1. Espace d’adressage partagé, pile d’exécution individuelle. 2. Le système traite le défaut de page et peut charger la page. 3. Elle empêche plusieurs threads d’entrer ensemble dans une section critique."],
    reference: ["Glossaire · Mémoire et exécution", "Processus : instance d’un programme avec ses ressources. Thread : fil d’exécution. Page : bloc d’espace d’adressage. Défaut de page : événement traité par le système lorsque la traduction ne permet pas de poursuivre l’accès.", "Un défaut de page peut être résolu par un chargement. L’accès provoque une erreur si l’adresse ou les droits sont invalides."],
  },
  {
    subjectId: "bdd",
    lab: ["Créer une base SQL de prêts", "Dans une base de test, créez Adherent, Livre et Pret. Définissez les clés primaires et étrangères, insérez deux adhérents et trois livres, puis écrivez une jointure qui affiche l’adhérent et le titre pour chaque prêt.", "Placez les identifiants d’adhérent et de livre dans Pret comme clés étrangères. Reliez les tables en joignant chaque clé étrangère à sa clé primaire. Testez un livre qui n’a jamais été prêté avec une jointure externe."],
    exam: ["Examen blanc · Modèle relationnel et SQL", "1. Où placer la clé étrangère dans la relation Client–Commande si un client peut passer plusieurs commandes ? 2. Quelle jointure conserve les clients sans commande ? 3. Quelle instruction annule les modifications d’une transaction ?", "1. Dans Commande, comme référence au client. 2. LEFT JOIN depuis Client. 3. ROLLBACK."],
    reference: ["Aide-mémoire · Construire une requête SQL", "FROM et JOIN réunissent les tables. WHERE filtre les lignes. GROUP BY forme les groupes. HAVING filtre les groupes. ORDER BY trie le résultat.", "Pour filtrer les groupes de plus de trois commandes, utilisez HAVING COUNT(*) > 3 après GROUP BY."],
  },
  {
    subjectId: "ing1-python",
    lab: ["Analyser un fichier de notes en Python", "Créez un fichier CSV avec étudiant et note. Lisez-le avec csv.DictReader, convertissez les notes et calculez leur moyenne. Signalez les lignes invalides et traitez le cas d’un fichier sans note valide.", "Ouvrez le fichier avec with. Utilisez float pour convertir et interceptez ValueError sur la ligne concernée. Divisez la somme par le nombre de notes valides seulement s’il est positif."],
    exam: ["Examen blanc · Boucles, fonctions et collections", "1. Donnez le résultat de list(range(1, 7, 2)). 2. Écrivez le principe d’une fonction qui compte les occurrences d’un mot dans une liste. 3. Expliquez l’intérêt de with open(...).", "1. [1, 3, 5]. 2. Initialisez un compteur à zéro, incrémentez-le lorsqu’un élément correspond et renvoyez-le. 3. Le fichier est fermé à la sortie du bloc."],
    reference: ["Aide-mémoire · Types et collections Python", "list conserve une séquence modifiable, tuple une séquence immuable, dict associe des clés à des valeurs et set représente un ensemble d’éléments uniques.", "Choisissez dict pour compter les occurrences par mot et set pour retirer les doublons quand l’ordre importe peu."],
  },
  {
    subjectId: "ing1-java",
    lab: ["Concevoir un catalogue de livres en Java", "Créez une classe Livre avec titre et disponibilité, puis une classe Catalogue qui conserve une List<Livre>. Programmez l’ajout et l’emprunt, et testez le cas d’un livre déjà emprunté.", "Utilisez des champs privés initialisés par le constructeur. Définissez une méthode emprunter qui change la disponibilité une seule fois et renvoie un résultat que l’appelant peut vérifier."],
    exam: ["Examen blanc · Conception objet et collections", "1. Pourquoi stocker un titre dans un champ privé ? 2. Que permet de déclarer une collection comme List<Livre> ? 3. Que choisir pour éviter les identifiants en double ?", "1. L’objet peut contrôler la façon dont le titre est lu ou modifié. 2. Le code utilise le contrat de List et peut accepter plusieurs implémentations. 3. Un Set, avec des règles d’égalité adaptées au type."],
    reference: ["Aide-mémoire · Classes, interfaces et exceptions", "Une classe décrit état et comportement. Une interface définit un contrat. Une exception indique qu’une opération n’a pas pu se dérouler normalement.", "Programmez contre l’interface pour les opérations génériques, et interceptez une exception à l’endroit où vous pouvez réellement la traiter."],
  },
  {
    subjectId: "ing1-ro",
    lab: ["Optimiser une production avec un tableur", "Maximisez 30x + 20y avec x + y ≤ 40 et 2x + y ≤ 60, où x et y sont positives ou nulles. Utilisez le solveur du tableur ou comparez les sommets de la zone réalisable.", "Les sommets sont (0,0), (30,0), (20,20) et (0,40). Les valeurs de l’objectif sont 0, 900, 1 000 et 800. La solution optimale est x = 20 et y = 20."],
    exam: ["Examen blanc · Modélisation et optimisation", "1. Formulez l’objectif si deux activités rapportent 8 et 5 par unité. 2. Traduisez une capacité de 24 heures avec des durées unitaires de 3 et 2 heures. 3. Vérifiez la solution x = 4, y = 6.", "1. Maximiser 8x + 5y. 2. 3x + 2y ≤ 24 avec x, y ≥ 0. 3. La solution utilise 24 heures et donne un objectif égal à 62. Sa réalisabilité ne suffit pas à prouver qu’elle est optimale."],
    reference: ["Fiche méthode · Formuler un modèle linéaire", "Définissez les variables et leurs unités, choisissez un objectif, écrivez les contraintes et précisez le domaine des variables. Pour un transport, contrôlez séparément les capacités des sources et les demandes des destinations.", "Dans une contrainte, les termes additionnés doivent partager une unité. Indiquez aussi si les quantités sont continues ou entières."],
  },
];

export const firstYearPractice: RevisionResource[] = practice.flatMap(({ subjectId, lab, exam, reference }) => {
  const activities = [
    { type: "TP", activity: lab, promptLabel: "Consignes", correctionLabel: "Vérification" },
    { type: "EXAMEN", activity: exam, promptLabel: "Sujet", correctionLabel: "Corrigé" },
    { type: "AUTRE", activity: reference, promptLabel: "À retenir", correctionLabel: "Application" },
  ] as const;
  return activities.map(({ type, activity: [title, prompt, correction], promptLabel, correctionLabel }) => ({
    subjectId, title, type, source: "AI Study Planner", language: "français",
    content: { prompt, correction, promptLabel, correctionLabel },
  }));
});

import type { TopicBank } from "./types";
export const COMMON_QUIZ_TOPICS: TopicBank = {
  "Algorithmique et programmation": [
    ["Pour répéter un traitement tant qu’une condition est vraie, on utilise…", "Une boucle conditionnelle", "Une affectation seule", "Un commentaire", "Une boucle réévalue sa condition et répète son corps tant que celle-ci reste vraie."],
    ["Une variable s vaut 0. Pour i de 1 à 3, on exécute s←s+i. Quelle est sa valeur finale ?", "6", "3", "5", "Les additions successives donnent 1, puis 3, puis 6."],
  ],
  "Tableaux et chaînes": [
    ["Dans un tableau de n éléments indexé à partir de 0, le dernier indice valide est…", "n−1", "n", "n+1", "Les indices valides vont de 0 à n−1."],
    ["Combien de fois le caractère a apparaît-il dans « banane » ?", "2", "3", "1", "Les caractères aux positions 1 et 3, avec indexation à partir de 0, sont des a."],
  ],
  "Sous-programmes": [
    ["Quel avantage apporte une fonction qui calcule un maximum ?", "Réutiliser et tester séparément ce traitement", "Supprimer tous les paramètres d’entrée", "Garantir la correction sans test", "Une fonction isole un traitement et précise ses entrées et son résultat."],
    ["Pour max(a,b) renvoyant le plus grand de deux nombres, comment obtenir le maximum de a,b,c ?", "max(max(a,b),c)", "max(a,b)+c", "max(a,b)−c", "Le premier appel fournit le maximum des deux premiers nombres, comparé ensuite au troisième."],
  ],
  "Récursivité, tri et recherche": [
    ["Quelle condition est nécessaire à une récursion qui termine ?", "Atteindre un cas de base après une progression appropriée", "Rappeler toujours la fonction avec la même entrée", "Supprimer toutes les conditions", "Un cas de base est nécessaire et les appels doivent progresser vers ce cas."],
    ["Quel prérequis permet la recherche dichotomique classique ?", "Un tableau trié selon l’ordre utilisé", "Un tableau contenant uniquement des nombres pairs", "Un tableau vide dans tous les cas", "L’ordre permet d’éliminer à chaque étape une moitié de l’intervalle."],
  ],
  "Fichiers et traitements": [
    ["Pourquoi enregistrer des données dans un fichier ?", "Pour les conserver au-delà de l’exécution du programme", "Pour empêcher toute lecture future", "Pour remplacer nécessairement chaque variable", "Un fichier apporte une persistance indépendante de la mémoire temporaire du programme."],
    ["Pour additionner les nombres d’un fichier, quelle démarche convient ?", "Initialiser la somme, lire chaque nombre jusqu’à la fin et l’ajouter", "Lire seulement le nom du fichier", "Réinitialiser la somme à chaque ligne avant d’oublier la précédente", "Le cumul doit conserver les contributions de toutes les valeurs lues."],
  ],
  "Bases de données relationnelles": [
    ["Quel est le rôle d’une clé primaire ?", "Identifier de manière unique une ligne", "Chiffrer automatiquement toutes les données", "Supprimer les relations entre tables", "Une clé primaire identifie un enregistrement sans ambiguïté."],
    ["Une commande référence son client. Quel mécanisme représente cette relation ?", "Une clé étrangère vers le client", "Une colonne sans aucune contrainte, obligatoirement", "Une copie de tous les clients dans chaque commande", "La clé étrangère relie la commande à la clé du client et peut assurer l’intégrité référentielle."],
  ],
  "Requêtes SQL": [
    ["Quelle clause filtre les lignes avant regroupement dans une requête SELECT ?", "WHERE", "ORDER BY", "GROUP BY seul", "WHERE applique une condition aux lignes ; ORDER BY organise le résultat."],
    ["Quelle requête liste les noms des élèves de classeId=2 ?", "SELECT nom FROM Eleve WHERE classeId=2", "DELETE FROM Eleve WHERE classeId=2", "SELECT classeId FROM Eleve ORDER BY nom", "SELECT choisit les colonnes et WHERE limite les lignes à la classe demandée."],
  ],
  "Développement web": [
    ["Quel langage décrit principalement la structure d’une page web ?", "HTML", "CSS", "SQL", "HTML structure le document ; CSS gère la présentation et SQL interroge des données."],
    ["Un formulaire vérifie les entrées dans le navigateur. Que doit encore faire le serveur ?", "Vérifier lui aussi les entrées et les autorisations", "Faire confiance à toutes les valeurs reçues", "Supprimer tous les contrôles d’accès", "Un client peut envoyer une requête sans passer par les contrôles du navigateur."],
  ],
  "Complexité": [
    ["Quelle est la complexité maximale d’une recherche linéaire dans n éléments ?", "O(n)", "O(1) pour toute recherche", "O(n²) nécessairement", "Une valeur absente peut nécessiter l’examen des n éléments."],
    ["Deux boucles imbriquées parcourent chacune n éléments. L’ordre de grandeur du nombre d’itérations est…", "n²", "2n", "log n", "Chaque itération de la première boucle réalise n itérations de la seconde."],
  ],
  "Tri & recherche": [
    ["Quel invariant aide à comprendre un tri par insertion ?", "Une partie initiale du tableau est déjà triée", "Tout le tableau est toujours vide", "Aucune comparaison n’est nécessaire", "Chaque insertion étend la partie triée en y plaçant le prochain élément."],
    ["Dans [1,3,5,7,9], on recherche 7 par dichotomie et examine d’abord 5. Quelle partie reste à explorer ?", "La partie située à droite de 5", "La partie située à gauche de 5", "Uniquement la valeur 1", "Puisque 7>5 et que le tableau est trié, la recherche se poursuit à droite."],
  ],
  "Récursivité": [
    ["À quoi sert le cas de base ?", "Arrêter les appels récursifs dans une situation définie", "Créer une boucle infinie", "Garantir à lui seul la terminaison de tout programme", "Le cas de base arrête la récursion s’il est effectivement atteint."],
    ["Avec f(0)=1 et f(n)=n×f(n−1) pour n>0, combien vaut f(3) ?", "6", "3", "9", "f(3)=3×2×1×f(0)=6."],
  ],
  "Graphes": [
    ["Un graphe est constitué notamment…", "De sommets et d’arêtes ou arcs", "Uniquement de tableaux triés", "Uniquement de fonctions dérivables", "Les sommets représentent des entités et les liens leurs relations."],
    ["Trois sommets d’un graphe simple non orienté sont reliés deux à deux. Combien d’arêtes existe-t-il ?", "3", "6", "2", "Les trois paires sont AB, AC et BC ; chaque paire est comptée une seule fois."],
  ],
  "Arbres": [
    ["Dans un arbre enraciné, une feuille est un nœud…", "Sans enfant", "Sans parent dans tous les cas", "Possédant obligatoirement deux enfants", "La feuille est définie par l’absence d’enfant."],
    ["Un arbre possède n sommets. Combien possède-t-il d’arêtes ?", "n−1", "n", "n²", "Un arbre est connexe et sans cycle ; il possède exactement n−1 arêtes."],
  ],
  "Algèbre linéaire": [
    ["Une combinaison linéaire de u et v a la forme…", "au+bv, avec a et b scalaires", "u/v dans tous les espaces", "a+u+b+v sans définition particulière", "Une combinaison linéaire additionne des multiples scalaires de vecteurs."],
    ["Pour u=(1,0) et v=(0,1), que vaut 2u+3v ?", "(2,3)", "(3,2)", "(5,5)", "On calcule coordonnée par coordonnée : (2,0)+(0,3)=(2,3)."],
  ],
  "Statistiques": [
    ["Quelle mesure est moins sensible à une valeur extrême que la moyenne ?", "La médiane", "La somme", "Le maximum", "La médiane dépend des positions centrales, tandis que la moyenne utilise toutes les valeurs."],
    ["Pour les valeurs 2,3,100, quelle est la médiane ?", "3", "35", "100", "Les valeurs étant ordonnées, la valeur centrale est 3."],
  ],
  "Suites & séries": [
    ["La somme 1+q+…+qⁿ, pour q≠1, vaut…", "(1−qⁿ⁺¹)/(1−q)", "nq", "qⁿ uniquement", "On obtient la somme géométrique en soustrayant q fois la somme à la somme initiale."],
    ["Combien vaut 1+1/2+1/4 ?", "7/4", "3/4", "3/2", "Avec le dénominateur 4, on additionne 4/4+2/4+1/4."],
  ],
  "Processus & threads": [
    ["Les threads d’un même processus partagent généralement…", "L’espace mémoire du processus", "Chacun un ordinateur physique exclusif", "Aucune ressource du processus", "Le partage de mémoire facilite les échanges mais impose une synchronisation adaptée."],
    ["Deux threads modifient un compteur partagé sans protection. Quel risque existe ?", "Une mise à jour perdue", "Une correction garantie par la simultanéité", "Une mémoire automatiquement infinie", "Une séquence lecture-modification-écriture peut s’entrelacer et perdre un incrément."],
  ],
  "Mémoire virtuelle": [
    ["La mémoire virtuelle permet notamment…", "De traduire des adresses virtuelles vers des ressources mémoire", "De rendre la mémoire physique infinie", "De supprimer toute protection entre processus", "La traduction et la protection des adresses reposent sur le système et le matériel."],
    ["Une page demandée n’est pas présente en mémoire physique. Quel événement peut survenir ?", "Un défaut de page", "Un paquet DHCP", "Une jointure SQL", "Un défaut de page permet au système de traiter l’absence de la page, éventuellement en la chargeant."],
  ],
  "Systèmes de fichiers": [
    ["Le rôle d’un système de fichiers est notamment…", "Organiser les fichiers, répertoires et métadonnées", "Calculer toutes les routes réseau", "Remplacer le processeur", "Le système de fichiers organise le stockage et l’accès aux données persistantes."],
    ["Une application ne peut pas ouvrir un fichier existant. Que vérifier parmi les premières hypothèses ?", "Le chemin et les permissions d’accès", "Uniquement la résolution de l’écran", "La couleur du dossier", "L’existence du fichier ne garantit ni un chemin correct ni le droit de lecture."],
  ],
  "Synchronisation": [
    ["Quel mécanisme protège une section critique ?", "Un mutex utilisé correctement", "Un commentaire dans le code", "Une duplication du nom de variable", "Le mutex peut assurer l’exclusion mutuelle autour d’une ressource partagée."],
    ["Deux threads prennent les verrous A et B dans des ordres opposés. Quel risque apparaît ?", "Un interblocage", "Une terminaison nécessairement plus rapide", "Une suppression automatique des verrous", "Chaque thread peut attendre le verrou détenu par l’autre."],
  ],
  "IP Addressing": [
    ["Une adresse IPv4 comporte…", "32 bits", "48 bits", "128 bits", "IPv4 utilise 32 bits, généralement écrits sous forme de quatre octets."],
    ["Combien d’adresses contient un bloc IPv4 /24 ?", "256", "24", "254 au total", "Il reste 8 bits, soit 2⁸=256 adresses ; le nombre d’hôtes usuels peut différer."],
  ],
  "DHCP": [
    ["À quoi sert DHCP ?", "Fournir automatiquement des paramètres réseau", "Traduire uniquement les noms de domaine", "Chiffrer tous les fichiers", "DHCP peut attribuer adresse IP, masque, passerelle et serveurs DNS."],
    ["Quel ordre décrit l’échange initial DHCP courant ?", "Discover, Offer, Request, Acknowledge", "Offer, Discover, Acknowledge, Request", "Request, Acknowledge, Discover, Offer", "Le client découvre les serveurs, reçoit une offre, la demande puis obtient la confirmation."],
  ],
  "DNS": [
    ["Quel est le rôle principal du DNS ?", "Associer des noms à des informations telles que des adresses IP", "Attribuer obligatoirement une adresse IP à chaque démarrage", "Filtrer tous les paquets entrants", "La résolution de noms et l’attribution automatique d’adresse sont des services différents."],
    ["Un serveur répond par son IP mais pas par son nom. Quelle piste vérifier ?", "La résolution DNS", "Uniquement l’alimentation du serveur", "L’absence certaine de toute connexion", "L’accès par IP montre que certaines communications fonctionnent ; la résolution du nom devient une hypothèse pertinente."],
  ],
  "Routage": [
    ["À quoi sert une table de routage ?", "Déterminer un prochain saut ou une interface de sortie", "Classer les fichiers par taille", "Remplacer les adresses IP par des mots de passe", "Le routage choisit comment acheminer un paquet vers sa destination."],
    ["Une destination correspond à une route /24 et à une route par défaut. Laquelle est normalement choisie ?", "La route /24", "Toujours la route par défaut", "Une route choisie au hasard", "La correspondance de préfixe la plus spécifique est prioritaire."],
  ],
  "VLAN": [
    ["Un VLAN sépare principalement…", "Des domaines de diffusion logiques", "Des écrans d’un même poste", "Les fichiers d’un répertoire", "Les VLAN partitionnent logiquement un réseau de commutation."],
    ["Pour transporter plusieurs VLAN entre deux commutateurs, on utilise couramment…", "Une liaison trunk configurée", "Un lien limité à un seul VLAN d’accès uniquement", "Un câble sans configuration garantissant toute séparation", "Le trunk transporte des trames de plusieurs VLAN selon les règles configurées."],
  ],
  "Firewall": [
    ["Un pare-feu permet principalement…", "D’autoriser ou bloquer des communications selon des règles", "De corriger tous les bugs d’une application", "De garantir à lui seul l’absence de toute attaque", "Le filtrage traite certains échanges ; il ne remplace pas tous les autres contrôles de sécurité."],
    ["Un serveur web doit joindre une base sur un port précis. Quelle règle est la plus limitée ?", "Autoriser cette source vers cette destination sur ce port", "Autoriser toutes les sources vers tous les ports", "Supprimer toutes les règles réseau", "La règle doit suivre le besoin réel en limitant sources, destinations et services."],
  ],
  "Normalisation": [
    ["Quel objectif poursuit la normalisation relationnelle ?", "Réduire certaines redondances et anomalies de mise à jour", "Dupliquer chaque valeur dans toutes les tables", "Supprimer toutes les clés", "Les dépendances entre attributs orientent la décomposition des relations."],
    ["Le nom du client est répété dans chaque commande et change de façon incohérente. Quelle amélioration envisager ?", "Séparer Client et Commande avec une référence", "Recopier le nom dans davantage de colonnes", "Supprimer l’identifiant du client", "Une table Client référencée centralise l’information et limite les mises à jour incohérentes."],
  ],
  "Transactions": [
    ["L’atomicité d’une transaction signifie…", "Toutes ses opérations sont validées ensemble ou annulées ensemble", "Chaque opération est toujours validée séparément", "Une opération ne peut jamais échouer", "L’atomicité évite un état où seule une partie des opérations liées serait validée."],
    ["Un virement débite A puis doit créditer B. Si le crédit échoue, que doit permettre la transaction ?", "Annuler également le débit", "Conserver nécessairement le débit seul", "Créditer un compte choisi au hasard", "Les deux écritures constituent une opération logique unique."],
  ],
  "NoSQL": [
    ["Le terme NoSQL désigne…", "Plusieurs familles de bases avec des modèles non exclusivement relationnels", "Une interdiction de toute requête", "Un seul produit identique dans tous les cas", "Documents, clé-valeur ou graphes sont des modèles différents regroupés sous ce terme."],
    ["Une base documentaire convient-elle automatiquement à tous les besoins transactionnels ?", "Non, il faut vérifier les garanties et les accès du système choisi", "Oui, son nom suffit à le garantir", "Oui, aucun schéma ni contrôle n’est jamais nécessaire", "Le choix dépend notamment du modèle de données, des requêtes et des garanties offertes."],
  ],
};

import type { TopicBank } from "./types";
export const ENGINEERING_QUIZ_TOPICS: TopicBank = {
  "Classes et encapsulation": [
    ["Pourquoi encapsuler le solde d’un compte bancaire ?", "Pour contrôler les modifications et préserver ses invariants", "Pour interdire toute méthode", "Pour rendre tous les champs modifiables sans contrôle", "L’interface expose les opérations autorisées et protège l’état interne."],
    ["Un retrait doit être refusé s’il dépasse le solde. Où garantir cette règle ?", "Dans l’opération métier de retrait, pas seulement dans l’interface graphique", "Uniquement dans le texte du bouton", "Uniquement dans un commentaire", "La règle doit rester vraie quel que soit le client appelant l’opération."],
  ],
  "Héritage et polymorphisme": [
    ["Que permet le polymorphisme par interface ?", "Appeler un même contrat avec plusieurs implémentations", "Garantir que toutes les classes ont le même code", "Supprimer tout comportement spécifique", "Le code client dépend du contrat plutôt que d’une implémentation unique."],
    ["Pour ajouter un paiement par carte et un paiement par virement, quel découpage est adapté ?", "Deux implémentations d’une interface de paiement", "Deux copies de toute l’application", "Une classe sans méthode de paiement", "Une interface commune permet d’étendre les moyens de paiement sans dupliquer tout le produit."],
  ],
  "Modélisation UML": [
    ["Quel diagramme représente les échanges entre objets dans le temps ?", "Un diagramme de séquence", "Un diagramme de classes seul", "Un histogramme", "Le diagramme de séquence représente les participants et les messages ordonnés."],
    ["Pour montrer qu’une commande possède plusieurs lignes, quel élément est utile ?", "Une association avec multiplicité entre Commande et Ligne", "Une adresse IP", "Un pourcentage de couverture réseau", "La multiplicité exprime le nombre d’objets pouvant participer à la relation."],
  ],
  "HTTP et API REST": [
    ["Quelle méthode HTTP sert normalement à consulter une ressource sans demander sa modification ?", "GET", "DELETE", "POST dans tous les cas", "GET possède une sémantique de consultation et ne devrait pas demander une mutation métier."],
    ["Une création de ressource réussie peut retourner…", "201 Created avec l’emplacement de la ressource", "404 Not Found comme succès de création", "500 Internal Server Error dans tous les cas", "201 décrit une création réussie ; les statuts d’erreur ne doivent pas simuler un succès."],
  ],
  "Persistance et transactions": [
    ["Pourquoi utiliser une transaction pour plusieurs écritures liées ?", "Pour préserver leur cohérence comme une opération logique", "Pour supprimer toutes les contraintes", "Pour garantir qu’aucune concurrence n’existe jamais", "Une transaction fournit des garanties précises, complétées par contraintes et niveaux d’isolation."],
    ["Deux clients réservent simultanément le même créneau. Quelle protection est robuste ?", "Une contrainte adaptée en base avec gestion de l’échec transactionnel", "Une vérification dans le navigateur uniquement", "Un message invitant à ne pas cliquer trop vite", "Une vérification préalable seule peut subir une course ; la base doit garantir l’invariant."],
  ],
  "Authentification et autorisation": [
    ["Quelle différence existe entre authentification et autorisation ?", "L’une identifie l’utilisateur, l’autre vérifie ses droits", "Les deux signifient seulement afficher son nom", "L’autorisation remplace toujours l’identification", "Savoir qui agit ne suffit pas à décider quelles opérations cette personne peut effectuer."],
    ["Un utilisateur change l’identifiant d’une séance dans une requête. Que doit vérifier le serveur ?", "Que la séance appartient au compte ou que son accès est autorisé", "Que le bouton était visible uniquement", "Que l’identifiant est positif uniquement", "La propriété et les droits doivent être contrôlés pour la ressource demandée."],
  ],
  "Tests unitaires": [
    ["Un test unitaire cherche principalement à vérifier…", "Un comportement limité avec des entrées contrôlées", "Tous les services externes en production simultanément", "La popularité de l’application", "Le périmètre limité rend l’échec plus facile à comprendre."],
    ["Une remise débute à 100 €. Quel ensemble de cas est particulièrement utile ?", "99 €, 100 € et 101 €", "Uniquement 1000 €", "Uniquement une capture du formulaire", "Les valeurs autour du seuil vérifient la frontière de la règle."],
  ],
  "Tests d’intégration": [
    ["Un test d’intégration évalue principalement…", "Les interactions entre plusieurs composants", "Uniquement l’orthographe d’une variable", "Uniquement une fonction sans dépendance", "Il peut vérifier, par exemple, la communication entre API et base."],
    ["Après avoir créé une réservation via l’API, quelle vérification complète utilement le test ?", "La relire et vérifier ses valeurs persistées", "Vérifier seulement la couleur du bouton", "Ignorer la réponse de l’API", "La relecture contrôle que l’écriture et l’accès aux données fonctionnent ensemble."],
  ],
  "Gestion de versions et revue de code": [
    ["Quel changement facilite généralement une revue ?", "Une modification ciblée avec explication et vérifications", "Une modification mélangeant plusieurs sujets sans description", "Une suppression de tous les tests", "Un périmètre clair facilite l’évaluation du comportement et des risques."],
    ["Une revue repère un cas limite non testé. Quelle action convient ?", "Clarifier le comportement attendu et ajouter une vérification utile", "Ignorer le cas parce que le code compile", "Renommer seulement le fichier", "La compilation ne prouve pas le respect de toutes les règles métier."],
  ],
  "Architecture et dépendances": [
    ["Quel intérêt présente une interface entre logique métier et stockage ?", "Réduire le couplage à une implémentation de stockage", "Supprimer les règles métier", "Rendre chaque opération réseau gratuite", "Le métier peut dépendre d’un contrat sans connaître tous les détails de persistance."],
    ["Pour remplacer une base sans modifier toutes les règles métier, quelle organisation aide ?", "Isoler l’accès aux données derrière une interface", "Disperser les requêtes dans chaque calcul métier", "Copier les identifiants de connexion dans tous les fichiers", "Une frontière explicite limite les changements à l’implémentation concernée."],
  ],
  "Services et communication": [
    ["Quel coût apparaît lorsqu’un appel local devient un appel entre services ?", "Latence et modes de panne réseau supplémentaires", "Disparition de toute possibilité d’échec", "Cohérence automatique de toutes les données", "Un appel distant peut échouer ou expirer indépendamment du service appelant."],
    ["Pour une petite équipe avec peu de besoins de déploiement séparé, que faut-il faire avant de choisir des microservices ?", "Comparer leurs coûts à ceux d’un monolithe modulaire", "Supposer qu’ils sont toujours plus simples", "Ignorer l’exploitation et les dépendances", "Le choix architectural dépend du contexte, des contraintes et de la capacité d’exploitation."],
  ],
  "Évolution et compatibilité": [
    ["Une évolution compatible doit notamment tenir compte…", "Des consommateurs existants de l’interface", "Uniquement du nom du nouveau développeur", "Uniquement de l’apparence du code", "Changer un contrat peut rompre des clients qui utilisent encore son ancienne forme."],
    ["Pour ajouter une colonne obligatoire à des données existantes, quelle stratégie est souvent appropriée ?", "Ajouter progressivement, remplir les données puis renforcer la contrainte", "Imposer immédiatement la contrainte sans vérifier les lignes existantes", "Supprimer toutes les données sans analyse", "Une migration progressive gère les anciennes lignes et les versions de l’application."],
  ],
  "Communication et réplication": [
    ["La réplication consiste à…", "Conserver plusieurs copies de données sur des nœuds", "Supprimer toute synchronisation", "Créer uniquement une copie du nom de l’application", "Les copies peuvent améliorer certains accès et la disponibilité, mais doivent être gérées."],
    ["Une réplique asynchrone est en retard après une écriture. Une lecture peut…", "Retourner temporairement une ancienne valeur", "Garantir toujours la dernière valeur immédiatement", "Prouver que toute donnée est perdue", "La propagation asynchrone implique un délai possible avant visibilité sur la réplique."],
  ],
  "Cohérence des données": [
    ["La cohérence éventuelle promet, sans nouvelles écritures…", "Une convergence des répliques à terme", "Des lectures instantanément identiques dans tous les cas", "L’absence de toute communication", "La garantie porte sur la convergence, pas sur l’identité immédiate des lectures."],
    ["Quel usage tolère plus facilement une valeur légèrement ancienne ?", "Un compteur indicatif de consultations", "La vérification immédiate d’un solde avant débit sans autre protection", "Une validation exigeant strictement la dernière écriture", "La tolérance à l’obsolescence dépend de la règle métier et de ses conséquences."],
  ],
  "Tolérance aux pannes": [
    ["À quoi sert un délai maximal sur un appel distant ?", "Borner l’attente et permettre de traiter l’échec", "Garantir que le serveur n’a pas exécuté la requête", "Garantir la livraison de tous les messages", "Un délai expiré ne prouve pas que le traitement distant n’a eu aucun effet."],
    ["Une demande de paiement est réessayée après un délai expiré. Quelle protection évite un double effet ?", "Une clé d’idempotence vérifiée côté serveur", "Un nouveau montant choisi au hasard", "Une nouvelle identité de paiement à chaque renvoi sans contrôle", "La même opération logique peut être reconnue et son effet appliqué une seule fois."],
  ],
  "Intégration et déploiement continus": [
    ["Quel est le rôle d’une chaîne d’intégration continue ?", "Exécuter automatiquement des vérifications sur les changements", "Éviter toute vérification avant livraison", "Garantir qu’aucun défaut ne peut subsister", "La CI automatise des contrôles définis ; elle ne démontre pas l’absence universelle de bugs."],
    ["Les tests obligatoires échouent dans le pipeline. Que doit faire une étape de déploiement conditionnée à ces tests ?", "Rester bloquée jusqu’à résolution de l’échec", "Déployer silencieusement malgré la condition", "Supprimer les résultats du test", "Le pipeline doit respecter ses conditions de validation."],
  ],
  "Conteneurs et configuration": [
    ["Où gérer de préférence les secrets d’une application conteneurisée ?", "Dans un mécanisme de configuration sécurisé séparé de l’image", "Dans une image publique", "Dans le nom d’un fichier visible par tous", "Séparer les secrets de l’image facilite leur protection et leur rotation."],
    ["La même image doit fonctionner en test et en production. Comment adapter l’adresse de la base ?", "Fournir une configuration propre à l’environnement", "Recompiler obligatoirement toute la logique métier", "Utiliser toujours la base de production pour les tests", "Une configuration externe permet de réutiliser l’artefact avec des paramètres différents."],
  ],
  "Observabilité et performance": [
    ["Quelle source permet de suivre un appel à travers plusieurs services ?", "Une trace distribuée correctement instrumentée", "Le nom d’une seule variable", "La couleur de l’interface", "Une trace relie des opérations et durées entre composants."],
    ["La latence augmente. Quelle première démarche est rigoureuse ?", "Mesurer et localiser le temps consommé avant d’optimiser", "Changer toutes les dépendances sans mesure", "Conclure immédiatement que la base est responsable", "Les mesures permettent de confronter les hypothèses à la réalité."],
  ],
  "Modèle relationnel": [
    ["Une clé étrangère sert à…", "Référencer une ligne d’une relation cible", "Chiffrer chaque table", "Remplacer chaque clé primaire", "Elle représente une référence et permet de contrôler l’intégrité référentielle."],
    ["Des lignes de commande référencent une commande inexistante. Quelle contrainte évite ce cas ?", "Une clé étrangère vers Commande", "Un tri alphabétique des produits", "Une moyenne des identifiants", "La contrainte interdit une référence qui ne correspond pas à la clé cible, selon les règles définies."],
  ],
  "Jointures et agrégations": [
    ["Pourquoi définir le niveau de détail avant une agrégation ?", "Pour éviter de compter plusieurs fois les mêmes faits", "Pour garantir que toutes les colonnes sont du texte", "Pour supprimer les conditions de jointure", "Une jointure peut multiplier les lignes avant l’agrégation."],
    ["Une commande de 100 € apparaît sur trois lignes après une jointure. SUM du total de commande donne 300 €. Quel est le problème ?", "Une multiplication des lignes au mauvais grain", "Une preuve que le client a payé 300 €", "Une impossibilité mathématique", "Le total est répété par la jointure ; il faut agréger au grain approprié."],
  ],
  "Qualité des données": [
    ["Quel contrôle vérifie qu’un identifiant censé être unique ne se répète pas ?", "Un contrôle d’unicité", "Un contrôle de couleur", "Une conversion de tous les nombres en images", "L’unicité fait partie des règles de qualité lorsque le modèle l’exige."],
    ["Un fichier contient des dates impossibles. Quelle démarche convient ?", "Détecter, documenter et traiter selon une règle explicite", "Les remplacer toutes par aujourd’hui sans justification", "Ignorer le problème dans le rapport", "Le traitement doit préserver la traçabilité et éviter de fabriquer des informations trompeuses."],
  ],
  "Extraction, transformation et chargement": [
    ["Quel ordre correspond à ETL ?", "Extraire, transformer, charger", "Charger, effacer, trier uniquement", "Évaluer, tester, lire uniquement", "Le traitement extrait les sources, applique les transformations et charge la destination."],
    ["Deux fichiers utilisent des formats de dates différents. À quelle étape harmoniser les dates ?", "Pendant la transformation", "Uniquement dans le titre du tableau de bord", "Après toute analyse sans relire les données", "Les formats doivent être rendus cohérents avant les calculs qui les utilisent."],
  ],
  "Modélisation dimensionnelle": [
    ["Que définit le grain d’une table de faits ?", "Ce que représente exactement une ligne", "Le nom du logiciel de reporting", "Le nombre de couleurs autorisées", "Le grain fixe le niveau de détail des mesures."],
    ["Pour analyser les ventes par date, produit et magasin, où placer le montant vendu ?", "Dans la table de faits au grain défini", "Uniquement dans les libellés de dimensions", "Dans chaque nom de magasin", "Les faits portent les mesures ; les dimensions décrivent les axes d’analyse."],
  ],
  "Chargements incrémentaux": [
    ["Un chargement incrémental traite principalement…", "Les nouveautés et modifications à intégrer", "Obligatoirement toutes les données depuis l’origine", "Uniquement les noms de fichiers", "Il s’appuie sur une stratégie de détection des changements."],
    ["Le même lot est rejoué après une interruption. Quel comportement faut-il rechercher ?", "Un résultat sans doublons grâce à une reprise maîtrisée", "Un doublement systématique des ventes", "Une suppression automatique de toutes les dimensions", "L’idempotence ou une stratégie équivalente rend la reprise sûre."],
  ],
  "Indicateurs métier": [
    ["Pour être reproductible, un indicateur doit préciser…", "Sa définition, sa période et ses sources", "Uniquement sa couleur", "Uniquement le nom de son auteur", "Les règles de calcul et le périmètre doivent être explicites."],
    ["Le chiffre d’affaires vaut 1000 € pour 20 commandes. Quel est le panier moyen ?", "50 €", "20 €", "20000 €", "Le panier moyen vaut chiffre d’affaires divisé par nombre de commandes."],
  ],
  "Tableaux de bord": [
    ["Le choix d’un graphique doit dépendre principalement…", "De la question à laquelle il répond", "Du nombre maximal d’effets visuels", "De la couleur préférée uniquement", "Le graphique doit rendre lisibles les comparaisons ou évolutions utiles."],
    ["Pour suivre une évolution mensuelle des ventes, quel graphique est généralement adapté ?", "Une courbe avec les mois dans l’ordre", "Un diagramme sans axe temporel ni légende", "Une liste de couleurs sans valeurs", "Une courbe temporelle facilite l’observation de l’évolution."],
  ],
  "Statistiques descriptives": [
    ["Que décrit un indicateur de dispersion ?", "L’étalement des valeurs", "Uniquement le nombre de colonnes", "La cause certaine d’une évolution", "La dispersion complète les indicateurs de tendance centrale."],
    ["Pour 10,10,10,100, quelle affirmation est correcte ?", "La moyenne vaut 32,5 et la médiane 10", "La moyenne et la médiane valent toujours 32,5", "La médiane vaut 100", "La valeur extrême augmente la moyenne ; les deux valeurs centrales sont 10."],
  ],
  "Pipelines distribués": [
    ["Pourquoi le partitionnement influence-t-il un traitement distribué ?", "Il modifie la répartition de charge et les échanges", "Il supprime nécessairement tout transfert", "Il rend chaque partition identique en taille par définition", "Une mauvaise répartition peut concentrer le travail sur quelques nœuds."],
    ["Une seule partition contient presque toutes les données. Quel problème risque-t-on ?", "Un déséquilibre de charge", "Une accélération garantie proportionnelle au nombre de machines", "La disparition de toute attente", "La partition dominante peut devenir le facteur limitant du traitement."],
  ],
  "Traitement par lots et en flux": [
    ["Un traitement en flux doit notamment gérer…", "Des événements continus, parfois tardifs", "Uniquement des fichiers définitivement clos", "L’absence de toute notion de temps", "Les événements peuvent arriver après la période qu’ils décrivent."],
    ["Un événement de 10 h arrive à 10 h 05. Quelle distinction est utile ?", "Temps de l’événement et temps de traitement", "Uniquement la taille de la police", "Nombre de colonnes et couleur du fichier", "Cette distinction permet de définir les fenêtres et la gestion des retards."],
  ],
  "Orchestration et reprise": [
    ["Le rôle de l’orchestration est notamment…", "Organiser les dépendances et l’exécution des tâches", "Supprimer tous les journaux", "Garantir la disponibilité de toute source", "Elle décrit l’enchaînement et aide à superviser les exécutions."],
    ["Une tâche de calcul dépend d’un chargement qui a échoué. Que faut-il éviter ?", "Publier silencieusement un résultat comme si le chargement avait réussi", "Signaler l’échec", "Prévoir une reprise", "La publication doit respecter les conditions de complétude du pipeline."],
  ],
  "Traçabilité et catalogue de données": [
    ["La traçabilité des données permet de connaître…", "Leurs sources et transformations", "Uniquement le logo de l’entreprise", "Uniquement le nombre de graphiques", "Elle relie les résultats aux étapes qui les ont produits."],
    ["Un indicateur change après une modification ETL. Que consulter ?", "La chaîne de transformations et les versions des règles", "Uniquement la résolution de l’écran", "Le classement alphabétique des équipes", "La traçabilité permet d’identifier la transformation ayant modifié le calcul."],
  ],
  "Sécurité et contrôle des accès": [
    ["Le principe du moindre privilège consiste à…", "Accorder les seuls droits nécessaires", "Donner tous les droits par défaut", "Partager le même compte administrateur partout", "Limiter les droits réduit les accès non nécessaires et leurs conséquences."],
    ["Un responsable régional ne doit voir que sa région. Quel contrôle convient ?", "Un filtrage d’accès vérifié sur les données autorisées", "Masquer seulement un bouton dans le navigateur", "Exporter toutes les régions puis demander de ne pas les lire", "Le contrôle doit empêcher l’accès aux données hors du périmètre autorisé."],
  ],
  "Tests et contrats de données": [
    ["Un contrat de données décrit notamment…", "La structure et les garanties attendues", "Uniquement une palette graphique", "L’absence de toute évolution future", "Types, règles de qualité et fraîcheur peuvent faire partie du contrat."],
    ["Un rapport quotidien utilise des données datant d’un mois. Quel contrôle aurait pu détecter cela ?", "Un contrôle de fraîcheur", "Un tri des colonnes par nom", "Une mise en gras du titre", "La fraîcheur mesure si les données respectent la récence attendue."],
  ],
  "Analyse exploratoire": [
    ["Une corrélation entre deux variables démontre-t-elle une causalité ?", "Non, des explications alternatives doivent être examinées", "Oui, dans tous les cas", "Oui, si le graphique est coloré", "Une association peut notamment provenir d’un facteur commun ou d’un biais."],
    ["Une baisse de ventes apparaît seulement dans une région. Quelle démarche aide ?", "Segmenter et vérifier données, période et hypothèses locales", "Conclure immédiatement à une baisse identique partout", "Supprimer la région du fichier", "La segmentation aide à localiser le phénomène avant d’en proposer une explication."],
  ],
  "Prévision et évaluation": [
    ["Pourquoi évaluer une prévision sur des observations non utilisées pour l’ajustement ?", "Pour estimer sa capacité à traiter de nouvelles données", "Pour garantir une erreur nulle", "Pour supprimer la variable à prévoir", "Une évaluation sur les données d’ajustement seules peut être trop optimiste."],
    ["Pour prévoir les ventes futures, quelle séparation évite une fuite temporelle évidente ?", "Apprendre sur le passé et évaluer sur une période ultérieure", "Utiliser les ventes futures dans les variables d’entrée", "Évaluer uniquement les lignes déjà apprises", "Les informations qui n’existeront pas au moment de la prévision ne doivent pas servir à la produire."],
  ],
  "Restitution et validation métier": [
    ["Une restitution utile présente…", "Résultats, hypothèses et limites", "Seulement une conclusion sans données", "Seulement les outils utilisés", "Les décideurs doivent pouvoir comprendre ce que les résultats permettent ou non d’affirmer."],
    ["Un indicateur est calculé correctement mais ne répond pas à la question initiale. Que faut-il revoir ?", "Son adéquation au besoin métier", "Uniquement la police du rapport", "Le nombre de lignes du programme uniquement", "La correction technique ne suffit pas si l’indicateur ne sert pas l’objectif demandé."],
  ],
  "Pointeurs et mémoire": [
    ["Un pointeur contient principalement…", "Une adresse mémoire", "Toujours la taille totale du disque", "Une copie automatique de tous les objets", "La validité de l’adresse dépend de l’objet référencé et de sa durée de vie."],
    ["Une fonction renvoie l’adresse d’une variable locale automatique. Quel est le risque après son retour ?", "L’objet local n’existe plus et le pointeur n’est plus valide pour y accéder", "La variable reste toujours valide", "Le pointeur devient automatiquement une allocation persistante", "La durée de vie de la variable locale se termine à la sortie de sa portée."],
  ],
  "Opérations sur les bits": [
    ["Pour activer certains bits sans changer les autres, on utilise couramment…", "Un OU binaire avec un masque", "Une affectation à zéro de tout le mot", "Une division réelle quelconque", "Le OU avec des bits à 1 active ces positions et conserve les autres."],
    ["En numérotant les bits à partir de 0, quel masque active le bit 3 ?", "1u << 3", "1u << 2", "0u << 3", "Décaler 1 de trois positions donne le masque binaire 1000."],
  ],
  "Organisation et tests du code": [
    ["Pourquoi séparer la logique de décision de l’accès aux capteurs ?", "Pour tester la logique avec des entrées simulées", "Pour interdire tous les tests sur carte", "Pour supprimer les besoins matériels", "Une interface permet de vérifier la décision indépendamment du périphérique réel."],
    ["Une alarme doit se déclencher au-dessus d’un seuil. Quel test est utile ?", "Tester juste en dessous, au seuil et juste au-dessus", "Tester uniquement une valeur très élevée", "Vérifier uniquement le nom de la fonction", "Les cas de frontière permettent de vérifier précisément l’opérateur de comparaison."],
  ],
  "Entrées-sorties et interruptions": [
    ["Une interruption permet notamment…", "De signaler un événement au processeur", "De rendre toute tâche instantanée", "De supprimer toutes les priorités", "Le processeur peut traiter un événement selon les mécanismes et priorités configurés."],
    ["Pourquoi éviter un traitement très long dans une routine d’interruption ?", "Il peut retarder d’autres activités ou interruptions", "Il augmente toujours la précision des mesures", "Il supprime automatiquement tout problème de concurrence", "Les durées de traitement doivent respecter les contraintes de réactivité du système."],
  ],
  "Timers et conversion analogique": [
    ["Un convertisseur analogique-numérique réalise…", "Une quantification d’une grandeur analogique en valeur numérique", "Une transmission mécanique", "Une suppression garantie de tout bruit", "La résolution fixe un nombre de niveaux ; la conversion n’élimine pas toute erreur de mesure."],
    ["Combien de niveaux possède un convertisseur de 12 bits ?", "4096", "12", "1024", "Le nombre de combinaisons possibles est 2¹²=4096."],
  ],
  "Interfaces série": [
    ["Quelle interface est généralement asynchrone, sans ligne d’horloge partagée entre émetteur et récepteur ?", "UART", "SPI", "I²C", "UART repose sur un débit convenu et un format de trame, contrairement aux interfaces synchrones citées."],
    ["Deux équipements UART utilisent des débits différents. Que risque-t-on ?", "Une réception incorrecte des données", "Une adaptation parfaite garantie sans configuration", "Un doublement certain de la mémoire", "Les paramètres de communication doivent être compatibles pour décoder correctement les bits."],
  ],
  "Logique combinatoire et séquentielle": [
    ["Quel élément distingue un comportement séquentiel d’un comportement combinatoire ?", "La prise en compte d’un état mémorisé", "L’absence nécessaire d’horloge dans tous les cas", "L’absence de toute entrée", "Les sorties d’un système séquentiel peuvent dépendre de son état antérieur."],
    ["Une demande doit rester active après relâchement du bouton, jusqu’à acquittement. Il faut…", "Mémoriser un état", "Relier la sortie uniquement à l’état instantané du bouton", "Supprimer toute condition", "Le maintien de la demande nécessite de conserver l’information après le changement d’entrée."],
  ],
  "Capteurs et conditionnement": [
    ["Pourquoi conditionner un signal de capteur ?", "Pour l’adapter à l’acquisition ou au traitement", "Pour garantir qu’il ne contient jamais de bruit", "Pour supprimer toute calibration", "Amplification, adaptation et filtrage peuvent faire partie du conditionnement."],
    ["Le capteur délivre 0 à 10 V mais l’entrée accepte 0 à 3,3 V. Que faut-il prévoir ?", "Une adaptation électrique appropriée avant connexion", "Une connexion directe sans vérification", "Un changement du nom de la variable uniquement", "Les niveaux doivent respecter les caractéristiques électriques de l’entrée."],
  ],
  "Énergie et consommation": [
    ["À puissance constante, l’énergie consommée vaut…", "Puissance × durée", "Puissance / durée", "Durée / tension", "La relation E=P×t suppose des unités cohérentes."],
    ["Un objet consomme 2 W pendant 3 h. Quelle énergie consomme-t-il ?", "6 Wh", "1,5 Wh", "5 Wh", "L’énergie vaut 2×3=6 wattheures."],
  ],
  "Tâches et échéances": [
    ["Dans un système temps réel, une échéance définit…", "La limite temporelle à respecter pour un résultat", "Uniquement le nombre de lignes du programme", "Une fréquence maximale du réseau mondial", "La correction temporelle complète la correction fonctionnelle."],
    ["Une action correcte arrive après son échéance stricte. Comment l’évaluer ?", "L’exigence temps réel n’est pas respectée", "Elle respecte nécessairement toutes les exigences", "Sa date d’arrivée est sans importance", "Pour une échéance stricte, la ponctualité fait partie du comportement requis."],
  ],
  "Ordonnancement et priorités": [
    ["L’ordonnancement décide principalement…", "Quelle tâche prête obtient le processeur", "La couleur des capteurs", "Le nom du fichier source", "Le choix dépend de la politique, des priorités et des tâches disponibles."],
    ["Une tâche haute priorité attend un mutex détenu par une tâche basse priorité. Quel phénomène faut-il examiner ?", "Une inversion de priorité", "Une disparition de toute attente", "Une augmentation automatique de la mémoire", "L’accès à une ressource partagée peut bloquer une tâche plus prioritaire."],
  ],
  "Synchronisation et concurrence": [
    ["Une section critique est une portion de code…", "Accédant à une ressource partagée qui nécessite une coordination", "Nécessairement écrite en assembleur", "Toujours dépourvue de toute variable", "La coordination protège les invariants lors d’accès concurrents."],
    ["Deux tâches modifient une même structure. Quelle protection est pertinente ?", "Protéger les opérations liées avec une synchronisation adaptée", "Protéger seulement le nom de la structure", "Supposer que l’ordre sera toujours favorable", "L’ensemble des lectures et écritures constituant une opération logique doit être considéré."],
  ],
  "Démarrage et configuration": [
    ["Quel ordre simplifié correspond au démarrage d’un Linux embarqué ?", "Chargeur de démarrage, noyau, espace utilisateur", "Application utilisateur, noyau, chargeur", "Base de données, écran, batterie uniquement", "Le chargeur prépare le lancement du noyau, qui initialise le système et démarre l’espace utilisateur."],
    ["Une image est destinée à une autre architecture processeur. Que faut-il vérifier avant de l’utiliser ?", "La compatibilité de la cible et de la chaîne de compilation", "Uniquement le nom du fichier", "Uniquement sa couleur dans l’explorateur", "Le code exécutable et les composants doivent être adaptés à l’architecture visée."],
  ],
  "Communication IoT": [
    ["Que doit prévoir un objet qui transmet des mesures sur une connexion intermittente ?", "Une stratégie de mise en attente et de reprise", "L’hypothèse d’un réseau toujours disponible", "L’effacement systématique de toute mesure avant envoi", "Les interruptions et les répétitions possibles doivent être prises en compte."],
    ["Une mesure est renvoyée après une coupure. Comment éviter de la compter deux fois côté serveur ?", "Lui associer un identifiant permettant la déduplication", "Changer son unité au hasard", "Supprimer l’heure de mesure", "Un identifiant stable permet de reconnaître le même événement logique."],
  ],
  "Mise à jour et sécurité": [
    ["Avant d’appliquer une mise à jour embarquée, il faut notamment vérifier…", "Son authenticité et son intégrité", "Uniquement sa taille apparente", "Uniquement la couleur du bouton", "La vérification empêche d’accepter un logiciel altéré ou provenant d’une origine non autorisée."],
    ["Une coupure survient pendant la mise à jour. Quelle conception améliore la reprise ?", "Une stratégie conservant une version de démarrage stable", "Écraser la seule version sans mécanisme de récupération", "Supprimer le chargeur avant toute vérification", "Une stratégie de retour ou de bascule réduit le risque de rendre l’équipement inutilisable."],
  ],
  "Mesures et instrumentation": [
    ["Une mesure reproductible doit documenter…", "Instrument, conditions et protocole", "Uniquement le résultat préféré", "Uniquement le nom du responsable", "Le résultat doit pouvoir être interprété à partir des conditions d’obtention."],
    ["Pour mesurer le délai capteur-actionneur, quelle observation est adaptée ?", "Repérer temporellement l’entrée et la sortie avec un dispositif approprié", "Mesurer seulement la longueur du câble", "Compter les fichiers du programme", "La différence entre les instants des événements caractérise le délai observé."],
  ],
  "Tests sur cible": [
    ["Pourquoi compléter la simulation par des tests sur la cible ?", "Pour observer les interactions et contraintes du matériel réel", "Parce qu’une simulation ne sert jamais", "Pour supprimer les exigences de test", "Le comportement réel peut dépendre de l’alimentation, des périphériques et des temporisations."],
    ["Un capteur peut être débranché. Quel scénario faut-il tester ?", "La détection de l’anomalie et le comportement de repli", "Uniquement son fonctionnement nominal", "Seulement la couleur du boîtier", "Le système doit être évalué face aux défaillances prévues dans ses exigences."],
  ],
  "Fiabilité et projet d’intégration": [
    ["Un critère d’acceptation doit être…", "Observable et vérifiable", "Toujours formulé comme « tout doit marcher »", "Indépendant des exigences", "Un critère précis permet de décider si une exigence est satisfaite."],
    ["Une exigence impose une réaction en moins de 20 ms. Quelle preuve est pertinente ?", "Des mesures du délai dans des conditions d’essai définies", "Une capture du code sans exécution", "Le nom du microcontrôleur seul", "La preuve doit porter sur le comportement temporel requis, avec un protocole adapté."],
  ],
  "Adressage et sous-réseaux": [
    ["Un préfixe IPv4 /26 laisse combien de bits pour les adresses à l’intérieur du bloc ?", "6", "26", "8", "Une adresse IPv4 contient 32 bits ; 32−26=6."],
    ["Pour découper un bloc /24 en quatre sous-réseaux égaux, quel préfixe utiliser ?", "/26", "/25", "/28", "Deux bits supplémentaires fournissent quatre sous-réseaux : 24+2=26."],
  ],
  "VLAN et liaisons trunk": [
    ["Une liaison trunk transporte généralement…", "Plusieurs VLAN selon sa configuration", "Un seul fichier texte", "Tous les VLAN sans aucune règle possible", "Les VLAN autorisés et le traitement des trames doivent être configurés."],
    ["Un VLAN n’est pas autorisé sur le trunk entre deux commutateurs. Quel effet est plausible ?", "Les échanges de ce VLAN ne traversent pas cette liaison", "Tous les VLAN deviennent identiques", "Le serveur DNS crée automatiquement un nouveau trunk", "Le transport du VLAN dépend de son autorisation sur le lien."],
  ],
  "Routage IP": [
    ["La règle du préfixe le plus long sélectionne…", "La route correspondante la plus spécifique", "La route dont le nom est le plus long", "Toujours la route par défaut", "La longueur du préfixe exprime la spécificité de la correspondance."],
    ["Pour 10.1.2.5, des routes 10.0.0.0/8 et 10.1.2.0/24 existent. Laquelle est retenue selon cette règle ?", "10.1.2.0/24", "10.0.0.0/8", "Aucune car deux routes correspondent", "Le préfixe /24 est plus spécifique que /8."],
  ],
  "Utilisateurs et permissions": [
    ["Pourquoi limiter les permissions d’un service Linux ?", "Pour réduire les opérations et données auxquelles il peut accéder", "Pour lui donner automatiquement tous les privilèges", "Pour supprimer toute journalisation", "Le moindre privilège limite notamment les conséquences d’une compromission."],
    ["Un fichier contient un secret utilisé par un service. Quel choix est le plus approprié ?", "Autoriser seulement les comptes qui en ont besoin", "Accorder la lecture à tous sans analyse", "Publier le contenu dans un dépôt public", "L’accès doit suivre le besoin d’utilisation, y compris pour les sauvegardes et copies."],
  ],
  "DNS et DHCP": [
    ["Quelle association est correcte ?", "DNS : résolution de noms ; DHCP : attribution de paramètres réseau", "DNS : création des comptes ; DHCP : tri des fichiers", "DNS et DHCP : même fonction dans tous les cas", "Ces services sont complémentaires mais leurs fonctions sont différentes."],
    ["Un poste a une adresse IP valide et joint un serveur par IP, mais pas par nom. Que vérifier d’abord ?", "La configuration et les réponses DNS", "Uniquement la batterie du poste", "Uniquement l’affectation des permissions de fichiers", "Le symptôme oriente vers la résolution de noms sans prouver à lui seul la cause exacte."],
  ],
  "Diagnostic et journaux": [
    ["Un diagnostic rigoureux relie…", "Symptômes, hypothèses, tests et observations", "Une seule supposition à une conclusion certaine", "Uniquement les noms des machines", "Chaque test doit aider à confirmer ou écarter une hypothèse."],
    ["Un service est inaccessible. Quelle démarche est logique ?", "Vérifier successivement connectivité, résolution, port et service", "Réinstaller tout avant d’observer", "Effacer tous les journaux", "Une démarche par couches permet de localiser la panne en conservant les preuves utiles."],
  ],
  "Segmentation et filtrage": [
    ["La segmentation vise notamment à…", "Limiter les communications entre zones selon les besoins", "Permettre toute communication sans contrôle", "Remplacer toutes les sauvegardes", "L’organisation en zones aide à définir et réduire les échanges nécessaires."],
    ["Une API seule doit accéder au port de la base. Quelle règle convient ?", "Autoriser l’API vers la base sur ce port et limiter les autres accès", "Autoriser tous les postes sur tous les ports", "Supprimer toute distinction de zones", "Le filtrage doit correspondre au flux attendu sans ouvrir des accès inutiles."],
  ],
  "VPN et accès distants": [
    ["Un VPN dispense-t-il de contrôler les droits de ses utilisateurs ?", "Non, les autorisations restent nécessaires", "Oui, tout utilisateur connecté doit tout voir", "Oui, si le mot VPN apparaît dans la configuration", "Le tunnel et les droits d’accès répondent à des besoins distincts."],
    ["Un prestataire n’a besoin que d’un service interne. Que lui accorder ?", "Un accès limité à ce service selon son besoin", "Un accès administrateur à tout le réseau", "Les secrets de tous les utilisateurs", "La connexion distante doit respecter le principe du moindre privilège."],
  ],
  "Durcissement et sauvegardes": [
    ["Le durcissement d’un serveur consiste notamment à…", "Réduire les services et privilèges inutiles", "Activer tous les services disponibles", "Désactiver toutes les mises à jour sans analyse", "La réduction de la surface exposée s’accompagne de configurations et mises à jour adaptées."],
    ["Comment vérifier qu’une sauvegarde est réellement exploitable ?", "Tester une restauration dans des conditions maîtrisées", "Vérifier seulement que le fichier porte le mot sauvegarde", "Compter uniquement les dossiers", "La création d’une sauvegarde ne garantit pas à elle seule la récupération des données."],
  ],
  "Routage dynamique": [
    ["Un protocole de routage dynamique permet notamment…", "D’échanger des informations pour construire des routes", "De supprimer les adresses des interfaces", "De garantir un temps de convergence nul", "Les routes peuvent évoluer en fonction des informations et changements de topologie."],
    ["Après la perte d’un lien, que faut-il observer ?", "La convergence vers des chemins valides et son impact sur le service", "Uniquement le nom du routeur", "La disparition certaine de tout autre lien", "Une modification de topologie peut produire une interruption ou des chemins transitoires."],
  ],
  "Redondance et continuité": [
    ["Deux serveurs suffisent-ils à garantir la disponibilité d’un service ?", "Non, des dépendances communes peuvent rester critiques", "Oui, sans aucun autre mécanisme", "Oui, même sans alimentation", "Stockage, réseau, alimentation ou procédure de bascule peuvent rester des points de panne uniques."],
    ["Deux serveurs dépendent du même équipement réseau non redondé. Quel risque subsiste ?", "Une panne de cet équipement peut couper les deux serveurs", "Aucun risque de panne commune", "Une réplication automatique du routeur", "La redondance doit être analysée sur l’ensemble de la chaîne de service."],
  ],
  "Qualité de service": [
    ["La gigue correspond principalement…", "À la variation du délai de transmission", "Au nombre de comptes utilisateurs", "À la capacité totale du disque", "La régularité des délais compte notamment pour des communications interactives."],
    ["Pour une communication vocale, quel ensemble d’indicateurs est pertinent ?", "Latence, gigue et pertes de paquets", "Uniquement la taille du disque", "Uniquement le nombre de caractères de l’adresse IP", "La qualité d’une communication vocale dépend notamment des délais, de leur variation et des pertes."],
  ],
  "Machines virtuelles et réseaux virtuels": [
    ["Un commutateur virtuel permet notamment…", "De relier des interfaces réseau virtuelles", "De remplacer toute politique d’accès", "De supprimer tout besoin de configuration IP", "La virtualisation change le support des équipements mais ne supprime pas les règles réseau."],
    ["Pour séparer administration et trafic applicatif dans un laboratoire virtuel, que prévoir ?", "Des réseaux et règles d’accès distincts selon le besoin", "Un seul réseau ouvert sans analyse", "Seulement des noms de machines différents", "La séparation doit être assurée par la configuration effective, pas seulement par les noms."],
  ],
  "Réseaux cloud et accès": [
    ["Une adresse privée garantit-elle à elle seule l’isolation d’une ressource cloud ?", "Non, routage et règles d’accès doivent être vérifiés", "Oui, quelle que soit la configuration", "Oui, sans examiner les interconnexions", "Une adresse privée peut rester accessible par des chemins et autorisations configurés."],
    ["La base ne doit être accessible que par l’API. Que contrôler ?", "Les flux autorisés entre sous-réseaux et les règles de la base", "Uniquement le nom du sous-réseau", "Uniquement la couleur du tableau de bord cloud", "Les routes et filtrages doivent concrètement limiter l’accès au service attendu."],
  ],
  "Automatisation de l’infrastructure": [
    ["Une configuration déclarative décrit principalement…", "Un état attendu de l’infrastructure", "Une suite de clics sans objectif explicite", "Une garantie d’absence de tout changement", "L’outil compare et applique des changements pour atteindre l’état décrit selon ses capacités."],
    ["Avant de déployer une nouvelle règle réseau automatisée, quelle étape est utile ?", "Examiner les changements et prévoir validation et retour arrière", "Appliquer sans lire le résultat attendu", "Supprimer le suivi des versions", "L’automatisation doit conserver une démarche de contrôle et de récupération."],
  ],
  "Métriques et alertes": [
    ["Une alerte utile doit correspondre à…", "Une situation compréhensible nécessitant une action", "Toute variation insignifiante sans contexte", "Un nom de fichier uniquement", "Une alerte exploitable indique une condition et oriente vers une vérification ou une action."],
    ["Une perte isolée sans impact déclenche des centaines d’alertes. Que revoir ?", "Les seuils, la durée et les conditions de déclenchement", "Uniquement la couleur de l’e-mail", "La suppression de toute observation du réseau", "Des conditions adaptées réduisent le bruit sans masquer les incidents importants."],
  ],
  "Analyse de trafic": [
    ["L’interprétation d’une capture dépend notamment…", "Du point de capture et de ce qu’il permet d’observer", "Uniquement du nom du logiciel", "D’une visibilité garantie sur tout le réseau", "Une capture locale ne montre pas nécessairement les échanges de tous les segments."],
    ["Pour examiner l’établissement d’une connexion TCP, quelle séquence cherche-t-on normalement ?", "SYN, SYN-ACK, ACK", "Discover, Offer, Request uniquement", "GET, SQL, COMMIT", "La poignée de main TCP courante comporte ces trois échanges."],
  ],
  "Gestion et bilan d’incident": [
    ["Quel objectif poursuit d’abord la réponse opérationnelle à un incident de service ?", "Rétablir le service en maîtrisant les risques", "Attribuer une faute avant toute observation", "Effacer les preuves avant l’analyse", "La remise en service et la conservation des observations permettent ensuite une analyse utile."],
    ["Quel bilan facilite la prévention d’un nouvel incident ?", "Une chronologie factuelle avec impact, causes et actions suivies", "Une liste d’accusations sans preuve", "Une conclusion sans date ni observation", "Les mesures préventives doivent être reliées aux causes observées et à des responsables d’action."],
  ],
};

import { SUBJECTS, type CHAPTERS } from "@/lib/data";
import type { Course } from "@/lib/courses";

export type EngineeringSpecialty = "genie-logiciel" | "business-intelligence" | "systemes-embarques" | "reseaux";
type Lesson = [name: string, summary: string, application: string];
type Module = { key: string; name: string; lessons: Lesson[] };
const moduleOf = (key: string, name: string, lessons: Lesson[]): Module => ({ key, name, lessons });
// Editorial revision curricula. Schools have their own semester plans and electives.
export const ENGINEERING_CURRICULUM_NOTE = "Parcours de révision type par spécialité et année. Les matières, options et semestres exacts dépendent du plan d’études de votre école.";
export const ENGINEERING_CURRICULUM_SOURCES = [
  { name: "ISI : départements et spécialités", url: "https://www.isi.rnu.tn/institut/departements/" },
  { name: "Suptech : cycle ingénieur", url: "https://suptech.tn/cycle_ingenieur/" },
  { name: "ENET’Com : plan d’études GII", url: "https://enetcom.rnu.tn/userfiles/files/Plan-Etudes/GII%202023-2024%20V2.pdf" },
];
const programmes: Record<EngineeringSpecialty, Record<2 | 3, Module[]>> = {
  "genie-logiciel": {
    2: [
      moduleOf("objet", "Conception et programmation objet", [
        ["Classes et encapsulation", "L’encapsulation protège l’état d’un objet derrière une interface explicite. Les invariants définissent les états valides.", "Concevoir un compte bancaire qui interdit un retrait supérieur au solde."],
        ["Héritage et polymorphisme", "Le polymorphisme permet d’utiliser une interface commune avec plusieurs implémentations. La composition est une alternative à l’héritage.", "Définir deux moyens de paiement derrière une interface commune."],
        ["Modélisation UML", "Un diagramme de classes décrit les relations structurelles ; un diagramme de séquence représente des échanges dans le temps.", "Modéliser le parcours de réservation d’une salle avec un diagramme de séquence."],
      ]),
      moduleOf("web", "Développement web et API", [
        ["HTTP et API REST", "HTTP décrit des requêtes et des réponses. GET sert à consulter une ressource ; une opération idempotente conserve le même effet si elle est répétée.", "Définir les routes et les statuts HTTP d’une API de réservation."],
        ["Persistance et transactions", "Une transaction regroupe des opérations liées pour préserver la cohérence des données. Les contraintes doivent aussi être vérifiées en base.", "Expliquer comment empêcher deux réservations concurrentes du même créneau."],
        ["Authentification et autorisation", "L’authentification identifie une personne ; l’autorisation contrôle ses droits. Les contrôles d’accès doivent être exécutés côté serveur.", "Décrire les droits d’un utilisateur et d’un administrateur sur une même ressource."],
      ]),
      moduleOf("qualite", "Tests et qualité logicielle", [
        ["Tests unitaires", "Un test unitaire vérifie un comportement limité à partir d’entrées contrôlées. Les cas limites rendent les hypothèses explicites.", "Tester le calcul d’une remise avec montant nul, seuil exact et entrée invalide."],
        ["Tests d’intégration", "Un test d’intégration vérifie les échanges entre composants, par exemple entre API et base de données.", "Définir un test qui crée puis relit une réservation via une API."],
        ["Gestion de versions et revue de code", "Des changements limités et une revue argumentée facilitent le suivi du code. Une revue vérifie compréhension, comportement et tests.", "Préparer une petite modification avec description, cas de test et critères de revue."],
      ]),
    ],
    3: [
      moduleOf("architecture", "Architecture logicielle avancée", [
        ["Architecture et dépendances", "Des interfaces explicites séparent logique métier et infrastructure. Une architecture s’évalue par rapport aux contraintes du produit.", "Isoler le stockage d’un service métier derrière une interface."],
        ["Services et communication", "Séparer un système en services ajoute des échanges réseau et des modes de panne. Le découpage doit suivre les responsabilités métier.", "Comparer un monolithe modulaire et plusieurs services pour une petite plateforme."],
        ["Évolution et compatibilité", "Une évolution d’API ou de schéma doit tenir compte des consommateurs existants. Les migrations progressives limitent les ruptures.", "Planifier l’ajout d’un champ obligatoire sans interrompre les anciens clients."],
      ]),
      moduleOf("distribue", "Systèmes distribués", [
        ["Communication et réplication", "La réplication conserve plusieurs copies des données. Elle impose de gérer leur synchronisation et les divergences temporaires.", "Comparer une lecture sur un serveur principal et sur une réplique en retard."],
        ["Cohérence des données", "La cohérence éventuelle garantit une convergence à terme en l’absence de nouvelles écritures. Les lectures peuvent temporairement différer.", "Décrire un cas où une lecture temporairement ancienne serait acceptable et un autre où elle poserait problème."],
        ["Tolérance aux pannes", "Des délais maximaux bornent l’attente. L’idempotence évite de multiplier les effets lorsqu’une opération est réessayée.", "Concevoir une clé d’idempotence pour une requête de paiement."],
      ]),
      moduleOf("devops", "DevOps et exploitation logicielle", [
        ["Intégration et déploiement continus", "Une chaîne CI vérifie automatiquement les changements. Le déploiement doit prévoir validation, observation et retour à une version stable.", "Décrire une chaîne de compilation, tests et déploiement avec arrêt en cas d’échec."],
        ["Conteneurs et configuration", "Un conteneur regroupe application et dépendances. La configuration et les secrets doivent être gérés séparément de l’image.", "Lister les paramètres nécessaires au déploiement d’une API et d’une base."],
        ["Observabilité et performance", "Journaux, métriques et traces apportent des vues complémentaires. Une optimisation doit répondre à une mesure reproductible.", "Proposer des mesures pour analyser une augmentation de la latence d’une API."],
      ]),
    ],
  },
  "business-intelligence": {
    2: [
      moduleOf("sql", "Bases de données décisionnelles et SQL", [
        ["Modèle relationnel", "Une clé primaire identifie une ligne ; une clé étrangère exprime une référence. Les cardinalités décrivent les relations possibles.", "Modéliser clients, commandes et lignes de commande avec leurs clés."],
        ["Jointures et agrégations", "Une jointure associe des lignes selon une condition. Une agrégation doit respecter le niveau de détail attendu pour éviter des doubles comptes.", "Calculer les ventes par client sans compter deux fois les lignes de commande."],
        ["Qualité des données", "Doublons, valeurs absentes et formats incohérents peuvent fausser les analyses. Les règles de correction doivent être documentées.", "Définir des contrôles pour un fichier de ventes contenant dates invalides et doublons."],
      ]),
      moduleOf("etl", "Intégration ETL et entrepôts de données", [
        ["Extraction, transformation et chargement", "Un traitement ETL extrait les sources, applique des transformations puis charge la destination. Chaque étape doit pouvoir être contrôlée.", "Dessiner le flux d’intégration de deux fichiers de ventes et d’une table clients."],
        ["Modélisation dimensionnelle", "Un modèle en étoile relie une table de faits à des dimensions. Le grain fixe ce que représente exactement une ligne de faits.", "Définir le grain, les mesures et les dimensions d’une analyse de ventes."],
        ["Chargements incrémentaux", "Un chargement incrémental traite les nouveautés et modifications. Sa reprise doit éviter pertes et doublons.", "Expliquer comment reprendre un chargement interrompu sans doubler les ventes."],
      ]),
      moduleOf("reporting", "Visualisation et reporting", [
        ["Indicateurs métier", "Un indicateur nécessite une définition, une période et une source. Deux équipes doivent pouvoir reproduire le même calcul.", "Définir précisément chiffre d’affaires, panier moyen et taux de retour."],
        ["Tableaux de bord", "Le choix d’un graphique dépend de la question. Les filtres et unités doivent être visibles pour éviter les interprétations trompeuses.", "Choisir trois graphiques pour comparer ventes mensuelles, régions et produits."],
        ["Statistiques descriptives", "Moyenne, médiane et dispersion décrivent différents aspects d’une distribution. Une valeur atypique peut fortement modifier la moyenne.", "Comparer moyenne et médiane sur des ventes comprenant une valeur exceptionnellement élevée."],
      ]),
    ],
    3: [
      moduleOf("data-engineering", "Ingénierie des données avancée", [
        ["Pipelines distribués", "Un pipeline distribué répartit les traitements. Les partitions et les échanges de données influencent son coût et sa durée.", "Proposer un partitionnement pour traiter un historique de ventes volumineux."],
        ["Traitement par lots et en flux", "Le traitement par lots travaille sur un ensemble borné ; le traitement en flux gère des événements continus et parfois tardifs.", "Comparer une mise à jour nocturne et un suivi presque en temps réel."],
        ["Orchestration et reprise", "L’orchestration organise les dépendances entre tâches. Les reprises doivent être observables et compatibles avec l’idempotence.", "Décrire la reprise d’un pipeline dont une source est indisponible."],
      ]),
      moduleOf("gouvernance", "Gouvernance et architecture décisionnelle", [
        ["Traçabilité et catalogue de données", "La traçabilité relie une donnée à ses sources et transformations. Un catalogue explicite propriétaire, définition et usages.", "Retracer un indicateur de ventes depuis le tableau de bord jusqu’aux sources."],
        ["Sécurité et contrôle des accès", "Les accès doivent correspondre au besoin métier. Les données sensibles nécessitent des règles de consultation et de diffusion explicites.", "Définir une matrice de droits pour analystes, responsables régionaux et administrateurs."],
        ["Tests et contrats de données", "Un contrat décrit structure et garanties attendues. Des tests vérifient notamment fraîcheur, unicité et cohérence des données.", "Écrire les contrôles bloquant la publication d’un rapport incomplet."],
      ]),
      moduleOf("analyse", "Analyse décisionnelle et projet BI", [
        ["Analyse exploratoire", "L’exploration recherche distributions, anomalies et relations. Une corrélation ne suffit pas à démontrer un lien causal.", "Proposer des hypothèses pour expliquer une baisse de ventes et les données permettant de les examiner."],
        ["Prévision et évaluation", "Une prévision doit être évaluée sur des observations non utilisées pour l’ajustement. Une séparation temporelle évite certaines fuites de données.", "Construire un protocole d’évaluation pour prévoir les ventes du mois suivant."],
        ["Restitution et validation métier", "Une recommandation doit préciser résultats, hypothèses et limites. La validation métier vérifie que les indicateurs répondent au besoin initial.", "Préparer une restitution comprenant un résultat, ses limites et une décision possible."],
      ]),
    ],
  },
  "systemes-embarques": {
    2: [
      moduleOf("c", "Programmation C et mémoire", [
        ["Pointeurs et mémoire", "Un pointeur contient une adresse. Sa validité dépend de la durée de vie et des limites de l’objet référencé.", "Repérer un accès hors limites dans le parcours d’un tableau."],
        ["Opérations sur les bits", "Les masques permettent de lire ou modifier certains bits sans altérer les autres. Les décalages nécessitent de maîtriser les types utilisés.", "Décrire un masque qui active le bit 3 en conservant les autres bits."],
        ["Organisation et tests du code", "Séparer traitement et accès matériel permet de tester la logique indépendamment de la carte. Les interfaces explicitent les échanges.", "Isoler une règle de déclenchement d’alarme dans une fonction testable."],
      ]),
      moduleOf("microcontroleurs", "Microcontrôleurs et périphériques", [
        ["Entrées-sorties et interruptions", "Une interruption signale un événement au processeur. Son traitement doit rester maîtrisé pour ne pas bloquer les autres activités.", "Comparer interrogation périodique et interruption pour détecter un bouton."],
        ["Timers et conversion analogique", "Un timer mesure ou déclenche des événements temporels. Un convertisseur analogique-numérique quantifie une tension selon sa résolution.", "Calculer le nombre de niveaux d’un convertisseur de 12 bits."],
        ["Interfaces série", "UART, SPI et I²C répondent à des organisations de communication différentes. Le câblage, le débit et les conditions d’échange doivent être vérifiés.", "Comparer les connexions nécessaires pour relier un capteur en SPI et en I²C."],
      ]),
      moduleOf("electronique", "Électronique numérique et acquisition", [
        ["Logique combinatoire et séquentielle", "Une logique combinatoire dépend des entrées actuelles ; une logique séquentielle conserve un état. Les chronogrammes décrivent leur évolution.", "Construire les états d’une commande qui mémorise une demande jusqu’à validation."],
        ["Capteurs et conditionnement", "Le conditionnement adapte un signal à la mesure. Bruit, gamme et calibration influencent la qualité des valeurs obtenues.", "Définir les contrôles avant d’interpréter les valeurs d’un capteur analogique."],
        ["Énergie et consommation", "La puissance moyenne et la durée d’utilisation déterminent l’énergie consommée. Les modes de veille peuvent réduire la consommation.", "Comparer deux stratégies de lecture d’un capteur alimenté par batterie."],
      ]),
    ],
    3: [
      moduleOf("temps-reel", "Systèmes temps réel", [
        ["Tâches et échéances", "Un système temps réel doit produire un résultat correct dans un délai imposé. Une échéance décrit la limite temporelle à respecter.", "Identifier périodes, durées d’exécution et échéances d’un système de contrôle."],
        ["Ordonnancement et priorités", "L’ordonnancement choisit les tâches exécutées. Les priorités doivent être analysées avec les ressources partagées et les blocages possibles.", "Tracer l’exécution de deux tâches périodiques avec des priorités différentes."],
        ["Synchronisation et concurrence", "Un mutex protège une ressource partagée. Une mauvaise synchronisation peut causer blocages ou accès concurrents incohérents.", "Décrire une section critique pour une mesure partagée entre deux tâches."],
      ]),
      moduleOf("linux-iot", "Linux embarqué et objets connectés", [
        ["Démarrage et configuration", "Le démarrage relie chargeur, noyau et espace utilisateur. Une image embarquée doit contenir les composants nécessaires à la cible.", "Décrire les principales étapes du démarrage d’une carte Linux."],
        ["Communication IoT", "Un protocole de messagerie organise les échanges entre objets et services. La perte de connexion impose une stratégie de reprise et de mise en attente.", "Concevoir l’envoi de mesures avec reprise après coupure réseau."],
        ["Mise à jour et sécurité", "Une mise à jour doit vérifier l’origine du logiciel et prévoir un retour à une version stable. Les secrets ne doivent pas être exposés dans le code.", "Décrire une procédure de mise à jour qui résiste à une coupure d’alimentation."],
      ]),
      moduleOf("validation", "Intégration et validation embarquée", [
        ["Mesures et instrumentation", "Une mesure doit préciser instrument, conditions et incertitudes. Les traces temporelles permettent de comparer comportement réel et exigences.", "Définir un protocole pour mesurer le délai entre entrée capteur et sortie actionneur."],
        ["Tests sur cible", "Les tests sur cible révèlent des comportements non visibles en simulation. Ils doivent couvrir entrées limites et modes de défaillance.", "Préparer un test simulant un capteur absent ou une mesure invalide."],
        ["Fiabilité et projet d’intégration", "Un système intégré nécessite des critères d’acceptation fonctionnels et temporels. Les résultats doivent être reproductibles et documentés.", "Rédiger les critères d’acceptation d’un prototype connecté et son plan de démonstration."],
      ]),
    ],
  },
  reseaux: {
    2: [
      moduleOf("routage", "Routage et commutation", [
        ["Adressage et sous-réseaux", "Un préfixe IPv4 fixe la partie réseau de l’adresse. Le découpage en sous-réseaux organise les domaines d’adressage.", "Découper un réseau /24 en quatre sous-réseaux de même taille."],
        ["VLAN et liaisons trunk", "Les VLAN séparent des domaines de diffusion logiques. Une liaison trunk transporte plusieurs VLAN selon la configuration des équipements.", "Dessiner deux VLAN et identifier les liaisons nécessaires entre deux commutateurs."],
        ["Routage IP", "Une table de routage détermine le prochain saut. Le choix utilise le préfixe correspondant le plus spécifique parmi les routes applicables.", "Déterminer la route choisie lorsqu’une route /24 et une route par défaut correspondent."],
      ]),
      moduleOf("services", "Administration Linux et services réseau", [
        ["Utilisateurs et permissions", "Les permissions contrôlent les opérations sur les fichiers. Les droits doivent être limités aux besoins du compte ou du service.", "Proposer des permissions pour un fichier de configuration contenant un secret."],
        ["DNS et DHCP", "DNS associe des noms à des informations ; DHCP fournit automatiquement des paramètres réseau à un client.", "Distinguer une panne de résolution DNS d’une absence d’adresse IP valide."],
        ["Diagnostic et journaux", "Le diagnostic relie symptômes, tests et hypothèses. Journaux et outils réseau permettent d’observer chaque étape de la communication.", "Décrire un diagnostic progressif pour un service inaccessible depuis un poste."],
      ]),
      moduleOf("securite", "Sécurité des infrastructures", [
        ["Segmentation et filtrage", "La segmentation limite les communications autorisées. Une règle de filtrage doit préciser source, destination et service nécessaires.", "Construire les règles permettant uniquement à un serveur web d’accéder à sa base."],
        ["VPN et accès distants", "Un VPN protège des communications sur un réseau sous-jacent. L’authentification et les droits restent nécessaires aux extrémités.", "Définir les accès d’un utilisateur distant à un seul service interne."],
        ["Durcissement et sauvegardes", "Le durcissement réduit les services et privilèges inutiles. Une sauvegarde n’est fiable que si sa restauration a été vérifiée.", "Établir une liste de contrôle pour configurer un serveur et tester sa restauration."],
      ]),
    ],
    3: [
      moduleOf("avance", "Réseaux avancés et haute disponibilité", [
        ["Routage dynamique", "Un protocole de routage échange des informations pour construire des chemins. Sa convergence doit être examinée après un changement de topologie.", "Décrire les étapes attendues après la perte d’un lien dans un réseau redondant."],
        ["Redondance et continuité", "La redondance nécessite des mécanismes de bascule et des tests. Plusieurs équipements ne garantissent pas la disponibilité si une dépendance commune subsiste.", "Identifier les points de panne uniques dans une infrastructure à deux serveurs."],
        ["Qualité de service", "La qualité de service organise le traitement de différents trafics. Débit, latence et gigue mesurent des aspects différents de la communication.", "Proposer des critères pour prioriser la voix par rapport à un transfert de fichiers."],
      ]),
      moduleOf("cloud", "Virtualisation et réseaux cloud", [
        ["Machines virtuelles et réseaux virtuels", "Un réseau virtuel relie des ressources logiques à l’aide de commutateurs et interfaces virtuels. Son isolation doit être vérifiée.", "Dessiner une architecture de test séparant administration et trafic applicatif."],
        ["Réseaux cloud et accès", "Sous-réseaux, tables de routage et règles d’accès définissent les communications cloud. Une adresse privée ne suffit pas à garantir l’isolation.", "Définir les communications autorisées entre frontal, API et base de données."],
        ["Automatisation de l’infrastructure", "Une configuration déclarative décrit un état attendu. Son application doit être versionnée, vérifiée et reproductible.", "Préparer un changement de règle réseau avec validation et procédure de retour arrière."],
      ]),
      moduleOf("supervision", "Supervision et réponse aux incidents", [
        ["Métriques et alertes", "Une alerte doit correspondre à une situation exploitable. Les seuils et durées évitent de confondre fluctuation normale et incident.", "Définir une alerte sur pertes de paquets prolongées avec une action attendue."],
        ["Analyse de trafic", "Une capture de paquets renseigne les échanges observés. Son interprétation dépend du point de capture et des limites de visibilité.", "Décrire les échanges à observer pour diagnostiquer un échec de connexion TCP."],
        ["Gestion et bilan d’incident", "La gestion d’incident vise à rétablir le service puis comprendre les causes. Une chronologie factuelle soutient les actions de prévention.", "Rédiger un bilan avec impact, détection, cause et actions correctives vérifiables."],
      ]),
    ],
  },
};

type Catalogue = { subjects: typeof SUBJECTS; chapters: typeof CHAPTERS; courses: Course[] };
const catalogues = new Map<string, Catalogue>();
for (const [specialty, years] of Object.entries(programmes)) {
  for (const year of [2, 3] as const) {
    const subjects = years[year].map((module, index) => ({ ...SUBJECTS[index % SUBJECTS.length], id: `ing${year}-${specialty}-${module.key}`, name: module.name, chapters: module.lessons.length }));
    const chapters: typeof CHAPTERS = {};
    const courses: Course[] = [];
    years[year].forEach((module, index) => {
      const subject = subjects[index];
      chapters[subject.id] = module.lessons.map(([name]) => ({ name, progress: 0, sessions: 0, status: "non-evalue" }));
      module.lessons.forEach(([name, summary, application], order) => courses.push({ id: `${subject.id}-${order + 1}`, subjectId: subject.id, chapter: name, title: `${order + 1}. ${name}`, sections: [{ title: "Notions essentielles", text: summary }, { title: "Application", text: application }] }));
    });
    catalogues.set(`${specialty}:${year}`, { subjects, chapters, courses });
  }
}
export function engineeringCatalogue(year?: number | null, specialty?: string | null) {
  return catalogues.get(`${specialty}:${year}`);
}
export const ENGINEERING_SUBJECTS = [...catalogues.values()].flatMap(catalogue => catalogue.subjects);
export const ENGINEERING_CHAPTERS = Object.assign({}, ...[...catalogues.values()].map(catalogue => catalogue.chapters)) as typeof CHAPTERS;
export const ENGINEERING_COURSES = [...catalogues.values()].flatMap(catalogue => catalogue.courses);

import type { TopicBank } from "./types";
export const BAC_QUIZ_TOPICS: TopicBank = {
  "Suites numériques": [
    ["Une suite vérifie u(n+1)=u(n)+3. Quelle est sa nature ?", "Arithmétique de raison 3", "Géométrique de raison 3", "Constante", "La différence entre deux termes consécutifs est constante et vaut 3."],
    ["Si u(0)=2 et u(n+1)=2u(n), combien vaut u(3) ?", "16", "8", "12", "Les termes successifs sont 2, 4, 8 et 16."],
  ],
  "Limites et continuité": [
    ["Quelle condition caractérise la continuité de f en a ?", "La limite de f en a est égale à f(a)", "f est nécessairement dérivable en a", "f(a) est nécessairement nul", "Une fonction continue en a est définie en a et sa limite y vaut f(a)."],
    ["Quelle est la limite de (2x+1)/x lorsque x tend vers +∞ ?", "2", "0", "+∞", "L’expression vaut 2+1/x et 1/x tend vers 0."],
  ],
  "Fonctions et dérivées": [
    ["Si f′ est strictement positive sur un intervalle, f y est…", "Strictement croissante", "Strictement décroissante", "Constante", "Le signe positif de la dérivée entraîne la croissance de la fonction."],
    ["Pour f(x)=x²+3x+2, combien vaut f′(1) ?", "5", "6", "3", "f′(x)=2x+3 ; en x=1, on obtient 5."],
  ],
  "Logarithme et exponentielle": [
    ["Sur quel ensemble réel ln(x) est-il défini ?", "x>0", "Tous les réels", "x≥0", "Le logarithme népérien réel est défini uniquement sur les réels strictement positifs."],
    ["Résoudre exp(2x)=exp(6).", "x=3", "x=6", "x=12", "L’exponentielle est injective : 2x=6, donc x=3."],
  ],
  "Primitives et calcul intégral": [
    ["Une primitive de 2x sur R est…", "x²", "2", "2x²", "La dérivée de x² est 2x ; toutes les primitives s’en déduisent par ajout d’une constante."],
    ["Combien vaut l’intégrale de 2x entre 0 et 2 ?", "4", "2", "8", "Avec F(x)=x², l’intégrale vaut F(2)−F(0)=4."],
  ],
  "Nombres complexes": [
    ["Si z=a+ib, quel est son conjugué ?", "a−ib", "−a+ib", "b+ia", "Le conjugué conserve la partie réelle et change le signe de la partie imaginaire."],
    ["Quel est le module de 3+4i ?", "5", "7", "25", "Le module vaut √(3²+4²)=√25=5."],
  ],
  "Probabilités": [
    ["Si P(A)>0, P(B sachant A) vaut…", "P(A∩B)/P(A)", "P(A)/P(B)", "P(A)+P(B)", "La probabilité conditionnelle rapporte l’intersection à la probabilité de la condition."],
    ["Deux lancers indépendants d’une pièce équilibrée donnent deux faces avec probabilité…", "1/4", "1/2", "1", "L’indépendance permet de multiplier 1/2 par 1/2."],
  ],
  "Géométrie dans l’espace": [
    ["Pour le plan 2x−y+3z=4, quel vecteur est normal ?", "(2,−1,3)", "(4,4,4)", "(−1,3,2)", "Les coefficients de x, y et z donnent un vecteur normal au plan."],
    ["Le point A(1,0,0) appartient-il au plan x+y+z=1 ?", "Oui, car 1+0+0=1", "Non, car deux coordonnées sont nulles", "Oui, car tout point appartient à ce plan", "On vérifie l’équation cartésienne avec les coordonnées du point."],
  ],
  "Arithmétique": [
    ["Quelle méthode calcule le PGCD par divisions successives ?", "L’algorithme d’Euclide", "Une dérivation", "Une interpolation", "On remplace le couple d’entiers par le diviseur et le reste jusqu’à un reste nul."],
    ["Quel est le PGCD de 84 et 30 ?", "6", "12", "3", "84=2×30+24 ; 30=24+6 ; 24=4×6, donc le PGCD vaut 6."],
  ],
  "Transformations du plan": [
    ["Quelle propriété une isométrie conserve-t-elle ?", "Les distances", "Uniquement les abscisses", "Toutes les positions des points", "Une isométrie conserve les distances, sans nécessairement fixer les points."],
    ["Une similitude de rapport 2 transforme un segment de longueur 3 en un segment de longueur…", "6", "5", "3", "Les longueurs sont multipliées par le rapport de la similitude."],
  ],
  "Matrices et systèmes linéaires": [
    ["Dans AX=B, que contient le vecteur X ?", "Les inconnues du système", "Les seuls coefficients constants", "Les valeurs propres imposées de A", "La matrice A contient les coefficients ; X contient les inconnues."],
    ["Résoudre x+y=5 et 2x−y=1.", "x=2 et y=3", "x=3 et y=2", "x=1 et y=4", "L’addition des deux équations donne 3x=6, puis y=3."],
  ],
  "Dipôles RC et RL": [
    ["Quelle est la constante de temps d’un circuit RC série ?", "RC", "R/C", "C/R", "Le produit résistance × capacité a la dimension d’une durée."],
    ["Pour R=1 kΩ et C=100 µF, combien vaut RC ?", "0,1 s", "100 s", "10 s", "1000×100×10⁻⁶=0,1 seconde."],
  ],
  "Oscillations électriques": [
    ["Dans un circuit LC idéal, l’énergie s’échange entre…", "Le condensateur et la bobine", "Deux résistances uniquement", "Le générateur et un interrupteur ouvert uniquement", "Le condensateur stocke l’énergie électrique et la bobine l’énergie magnétique."],
    ["Si L est multipliée par 4 et C reste constante, la période propre 2π√(LC) est…", "Multipliée par 2", "Multipliée par 4", "Divisée par 2", "La racine carrée du facteur 4 vaut 2."],
  ],
  "Oscillations mécaniques": [
    ["Pour une masse m et un ressort de raideur k, la période idéale vaut…", "2π√(m/k)", "2π√(k/m)", "m/k", "La période de l’oscillateur masse-ressort dépend de la racine du rapport m/k."],
    ["À raideur constante, multiplier la masse par 4 multiplie la période par…", "2", "4", "1/2", "La période est proportionnelle à √m."],
  ],
  "Ondes et propagation": [
    ["Quelle relation lie célérité v, longueur d’onde λ et fréquence f ?", "v=λf", "v=λ/f", "v=f/λ", "La distance parcourue pendant une période est une longueur d’onde."],
    ["Pour v=20 m/s et f=100 Hz, quelle est la longueur d’onde ?", "0,2 m", "5 m", "2000 m", "λ=v/f=20/100=0,2 m."],
  ],
  "Cinétique et équilibre chimique": [
    ["À l’équilibre chimique, les vitesses des réactions directe et inverse sont…", "Égales", "Nécessairement nulles", "Toujours croissantes", "L’équilibre est dynamique : les deux transformations se compensent."],
    ["Si l’avancement final vaut 0,08 mol, le temps de demi-réaction correspond à un avancement de…", "0,04 mol", "0,16 mol", "0,08 mol", "Le temps de demi-réaction correspond à la moitié de l’avancement final."],
  ],
  "Acides, bases et pH": [
    ["À 25 °C, une solution aqueuse de pH 3 est…", "Acide", "Neutre", "Basique", "À cette température, un pH inférieur à 7 caractérise une solution acide."],
    ["Si [H3O+]=10⁻³ mol/L, le pH vaut…", "3", "−3", "0,001", "pH=−log10(10⁻³)=3."],
  ],
  "Estérification et hydrolyse": [
    ["L’estérification d’un acide carboxylique et d’un alcool forme…", "Un ester et de l’eau", "Un sel et du dioxygène", "Un alcool uniquement", "L’estérification met en jeu les fonctions acide carboxylique et alcool."],
    ["Dans un équilibre d’estérification, retirer de l’eau peut favoriser…", "La formation de l’ester", "La disparition obligatoire de l’ester", "L’arrêt définitif de toute réaction", "Retirer un produit peut déplacer l’équilibre vers sa formation et donc vers l’ester."],
  ],
  "Reproduction humaine": [
    ["Quel événement réunit les patrimoines génétiques des deux gamètes ?", "La fécondation", "La mitose seule", "La sécrétion hormonale seule", "La fécondation réunit les gamètes pour former la cellule-œuf."],
    ["Une hormone hypophysaire stimule une gonade. Ce lien relève principalement…", "D’une communication hormonale par le sang", "D’un contact direct entre les deux organes", "D’une transmission par les chromosomes", "Les hormones circulent et agissent sur des cellules cibles possédant les récepteurs adaptés."],
  ],
  "Génétique": [
    ["La méiose contribue à produire des cellules…", "Haploïdes à partir d’une cellule diploïde", "Toujours identiques et diploïdes", "Sans matériel génétique", "La méiose réduit le nombre de lots chromosomiques et participe au brassage génétique."],
    ["Dans Aa×Aa, avec ségrégation mendélienne simple, quelle proportion de descendants est aa ?", "1/4", "1/2", "3/4", "Les combinaisons sont AA, Aa, aA et aa, équiprobables dans ce modèle."],
  ],
  "Communication nerveuse": [
    ["Dans une synapse chimique, le message passe principalement grâce…", "À un neurotransmetteur", "À un échange de chromosomes", "À une fusion permanente des neurones", "Un neurotransmetteur libéré dans la fente agit sur des récepteurs postsynaptiques."],
    ["Quel ordre décrit une transmission synaptique chimique ?", "Arrivée du message, libération du neurotransmetteur, fixation aux récepteurs", "Fixation, libération, arrivée du message", "Libération, disparition du neurone, arrivée du message", "Le message présynaptique déclenche la libération qui précède l’action postsynaptique."],
  ],
  "Immunité": [
    ["Quelle propriété caractérise notamment l’immunité adaptative ?", "Une mémoire immunitaire", "L’absence de spécificité dans tous les cas", "L’absence de lymphocytes", "Les lymphocytes mémoire permettent une réponse secondaire adaptée à un antigène déjà rencontré."],
    ["Après une vaccination efficace, une nouvelle exposition au même antigène peut provoquer une réponse…", "Plus rapide grâce aux cellules mémoire", "Toujours plus lente", "Sans aucune intervention de l’immunité", "La vaccination prépare une mémoire ; elle ne signifie pas que tous les agents infectieux sont éliminés à l’avance."],
  ],
  "Muscle et activité physique": [
    ["Quelle molécule fournit directement l’énergie utilisée par la contraction musculaire ?", "L’ATP", "L’ADN", "L’anticorps", "L’hydrolyse de l’ATP participe aux mécanismes de contraction."],
    ["Pourquoi les besoins en dioxygène peuvent-ils augmenter pendant un effort ?", "Pour soutenir les voies aérobies de production d’ATP", "Pour transformer directement le dioxygène en muscle", "Pour supprimer tout besoin de nutriments", "La respiration cellulaire utilise du dioxygène pour contribuer à la régénération de l’ATP."],
  ],
  "Analyse fonctionnelle et GRAFCET": [
    ["Une transition de GRAFCET est franchissable si…", "Ses étapes amont sont actives et sa réceptivité est vraie", "Toutes les étapes du système sont inactives", "La réceptivité est fausse", "Les conditions d’activation et de réceptivité sont nécessaires au franchissement."],
    ["Pour sortir un vérin puis le rentrer après détection de fin de course, la rentrée doit être déclenchée par…", "La validation de la transition associée au capteur de sortie", "La seule couleur du vérin", "La suppression de toutes les étapes", "Le capteur fournit l’information permettant de passer à l’étape de rentrée."],
  ],
  "Logique combinatoire et séquentielle": [
    ["Un système séquentiel se distingue par…", "Un état mémorisé influençant son comportement", "L’absence de toute entrée", "Des sorties indépendantes de tout état", "Le comportement séquentiel dépend des entrées et de l’état antérieur."],
    ["Une commande exige deux sécurités A et B simultanément actives. Quelle fonction utiliser ?", "A ET B", "A OU B", "NON A", "ET vaut vrai uniquement lorsque les deux conditions sont vraies."],
  ],
  "Acquisition et traitement des signaux": [
    ["Quel est le rôle principal d’un capteur ?", "Transformer une grandeur physique en signal exploitable", "Remplacer toute la partie commande", "Stocker obligatoirement tous les programmes", "Le capteur fournit une information sur une grandeur mesurée."],
    ["Un signal de capteur doit être amplifié avant conversion. Cette opération relève…", "Du conditionnement du signal", "De la transmission mécanique", "Du changement de parcours scolaire", "Le conditionnement adapte amplitude, filtrage ou niveau du signal au traitement suivant."],
  ],
  "Microcontrôleurs": [
    ["Un microcontrôleur peut notamment…", "Lire des entrées et commander des sorties selon un programme", "Mesurer toute grandeur sans périphérique", "Fonctionner sans programme dans tous les cas", "Le programme traite les informations d’entrée et détermine les actions de sortie."],
    ["Pour allumer une LED seulement lorsqu’un bouton est actif, le programme doit…", "Lire le bouton puis mettre à jour la sortie correspondante", "Écrire uniquement dans une variable sans commander de sortie", "Ignorer la valeur du bouton", "Le comportement attendu exige de relier explicitement l’état d’entrée à la commande de sortie."],
  ],
  "Conversion et commande de l’énergie": [
    ["Le rendement d’un système est le rapport…", "Puissance utile / puissance absorbée", "Puissance absorbée / puissance utile", "Tension / durée", "Le rendement compare la puissance rendue utile à celle reçue."],
    ["Un dispositif absorbe 24 V×2 A avec un rendement de 80 %. Sa puissance utile vaut…", "38,4 W", "48 W", "60 W", "La puissance absorbée vaut 48 W ; la puissance utile vaut 0,8×48=38,4 W."],
  ],
  "Lecture du dessin d’ensemble": [
    ["À quoi sert la nomenclature d’un dessin d’ensemble ?", "Identifier les pièces par leurs repères et désignations", "Remplacer toutes les dimensions", "Déterminer uniquement la vitesse du moteur", "La nomenclature relie les repères du dessin aux pièces de l’assemblage."],
    ["Pour comprendre une pièce intérieure masquée, quelle représentation est particulièrement utile ?", "Une vue en coupe adaptée", "Une liste de prix", "Une vue sans aucun repère", "Une coupe révèle les formes internes selon un plan de coupe choisi."],
  ],
  "Liaisons et schéma cinématique": [
    ["Une liaison pivot idéale autorise principalement…", "Une rotation autour d’un axe", "Trois translations libres", "Tous les mouvements sans contrainte", "La liaison pivot conserve une seule mobilité de rotation relative."],
    ["Pour guider une pièce suivant une translation rectiligne sans rotation, on choisit idéalement…", "Une liaison glissière", "Une liaison pivot", "Une liaison encastrement", "La glissière autorise une translation suivant sa direction de guidage."],
  ],
  "Transmission et transformation du mouvement": [
    ["Deux engrenages extérieurs en prise tournent…", "En sens opposés", "Toujours dans le même sens", "Sans relation entre leurs vitesses", "Le contact entre dentures extérieures inverse le sens de rotation."],
    ["Une roue motrice de 20 dents entraîne une roue de 40 dents. La vitesse de sortie vaut…", "La moitié de la vitesse d’entrée", "Le double de la vitesse d’entrée", "La même vitesse dans le même sens", "Le rapport des modules des vitesses vaut 20/40=1/2."],
  ],
  "Statique et résistance des matériaux": [
    ["Pour un solide en équilibre statique, les sommes des forces et des moments sont…", "Nulles", "Nécessairement positives", "Égales à sa vitesse", "Les équations d’équilibre imposent une résultante et un moment résultant nuls."],
    ["En traction simple, F=1000 N et S=100 mm² donnent une contrainte moyenne de…", "10 MPa", "100 MPa", "0,1 MPa", "F/S=10 N/mm², et 1 N/mm²=1 MPa."],
  ],
  "Cotation et fabrication": [
    ["Un ajustement dépend notamment…", "Des dimensions limites de l’arbre et de l’alésage", "Uniquement de la couleur des pièces", "Uniquement du nombre de vues du dessin", "Les tolérances déterminent les jeux ou serrages possibles à l’assemblage."],
    ["Un alésage mesure de 20,00 à 20,02 mm et l’arbre de 19,98 à 19,99 mm. Le jeu minimal vaut…", "0,01 mm", "0,04 mm", "−0,02 mm", "Le jeu minimal est l’alésage minimal moins l’arbre maximal : 20,00−19,99."],
  ],
  "Le sujet : conscience et inconscient": [
    ["Quelle question ouvre un problème philosophique sur la connaissance de soi ?", "La conscience de soi garantit-elle une connaissance complète de soi ?", "Quel mot faut-il recopier sans l’expliquer ?", "Combien de lignes contient le sujet ?", "La question confronte conscience immédiate et possibilité de zones méconnues du sujet."],
    ["Un élève affirme : « Je suis conscient de mon acte, donc je connais toutes ses motivations. » Que faut-il examiner ?", "Le passage de la conscience de l’acte à la connaissance de toutes ses causes", "Seulement la longueur de la phrase", "La vérité de la conclusion sans justification", "L’argument suppose qu’être conscient suffit à connaître toutes ses motivations ; cette implication doit être discutée."],
  ],
  "Autrui, identité et différence": [
    ["Reconnaître autrui implique principalement…", "Le considérer comme un sujet, sans exiger qu’il soit identique à soi", "Supprimer toute différence", "Accepter sans examen toutes ses opinions", "Reconnaissance, identité et accord d’opinion sont des notions distinctes."],
    ["Une différence culturelle est utilisée pour justifier une exclusion. Quel passage faut-il interroger ?", "Le passage de la différence constatée à une inégalité de droits", "La nécessité de nier toute diversité", "L’idée que toute description suffit à justifier une norme", "Un constat de différence ne justifie pas à lui seul une exclusion ou une hiérarchie de valeur."],
  ],
  "Science, vérité et technique": [
    ["Une connaissance scientifique se distingue d’une simple opinion par…", "Des méthodes explicites de justification et de mise à l’épreuve", "Le nombre de personnes qui la répètent uniquement", "L’impossibilité de toute révision", "La justification méthodique et la confrontation aux résultats permettent de discuter la validité scientifique."],
    ["Une technique fonctionne efficacement. Peut-on en conclure qu’elle est moralement souhaitable ?", "Non, l’efficacité ne suffit pas à établir sa valeur morale", "Oui, toute réussite technique est juste", "Oui, les conséquences n’ont aucune importance", "La possibilité technique et l’évaluation morale répondent à des questions différentes."],
  ],
  "Liberté, justice et État": [
    ["Pourquoi distinguer légalité et justice ?", "Une règle légalement adoptée peut encore être discutée au regard de principes de justice", "Toute loi est nécessairement injuste", "Le mot justice signifie seulement obéissance", "Distinguer ces notions permet d’examiner les fondements et les limites d’une règle."],
    ["Pour discuter « Obéir à la loi empêche-t-il d’être libre ? », quelle démarche convient ?", "Définir liberté et loi puis examiner leur opposition et leur articulation", "Répondre oui sans argument", "Remplacer le sujet par un récit sans lien", "La dissertation doit construire et examiner le problème posé, plutôt que supposer sa réponse."],
  ],
  "Art, beauté et expérience esthétique": [
    ["Quel problème concerne le jugement de goût ?", "Son rapport entre appréciation personnelle et prétention à être partagé", "Le poids matériel de toute œuvre uniquement", "La suppression de toute interprétation", "L’esthétique interroge notamment comment un jugement issu d’une expérience personnelle peut demander l’accord d’autrui."],
    ["Deux spectateurs jugent différemment une œuvre. Quelle discussion est pertinente ?", "Comparer leurs critères et les raisons de leurs jugements", "Conclure que toute discussion est impossible", "Déduire la qualité de l’œuvre de son seul prix", "Un désaccord invite à expliciter les critères, sans réduire automatiquement la valeur au prix ou à l’unanimité."],
  ],
  "Compréhension et analyse du texte": [
    ["Une réponse d’analyse solide associe…", "Une interprétation, un indice du texte et une explication", "Une citation sans lien avec la question", "Une opinion personnelle sans appui textuel", "Le relevé doit être expliqué pour justifier l’interprétation proposée."],
    ["Le texte répète « jamais » à plusieurs reprises. Pour analyser ce procédé, il faut…", "Identifier la répétition et expliquer son effet dans ce contexte", "Compter les mots sans interpréter", "Affirmer que toute répétition exprime nécessairement la joie", "La valeur d’un procédé dépend du sens et de la situation du passage."],
  ],
  "Langue et relations logiques": [
    ["Quel rapport exprime « bien que » ?", "La concession", "Le but", "La cause directe", "La concession introduit un fait qui n’empêche pas la réalisation de l’autre."],
    ["Choisir la forme correcte : « Bien qu’il … fatigué, il poursuit son travail. »", "soit", "est", "sera", "Dans cet emploi concessif, bien que commande le subjonctif : soit."],
  ],
  "Essai argumentatif": [
    ["Quelle organisation convient à un paragraphe argumentatif ?", "Idée, justification, exemple pertinent et lien avec le sujet", "Exemples sans idée directrice", "Liste de citations sans explication", "Le paragraphe doit défendre une idée et montrer en quoi les exemples la soutiennent."],
    ["Un exemple contredit la thèse défendue. Comment l’utiliser utilement ?", "L’examiner comme objection et ajuster l’argumentation", "Le présenter comme une preuve de la thèse sans explication", "Changer le sujet sans transition", "Une objection peut enrichir l’argumentation lorsqu’elle est reconnue et discutée."],
  ],
  "Reading comprehension": [
    ["What best supports an inference about a writer’s attitude?", "Relevant words and evidence from the passage", "An unrelated personal experience alone", "The number of paragraphs alone", "An inference must be justified by evidence in the text."],
    ["A passage presents benefits and limitations of online learning. Which title is most suitable?", "Online learning: opportunities and challenges", "Online learning has no limitations", "The history of ocean travel", "The title should reflect both sides discussed in the passage."],
  ],
  "Grammar and vocabulary": [
    ["Which form is used after be to construct the passive voice?", "A past participle", "An infinitive with to in every case", "A present participle in every case", "The basic passive construction uses be and a past participle."],
    ["Choose the passive of « Scientists developed new tools. »", "New tools were developed by scientists.", "New tools are develop by scientists.", "New tools was developing scientists.", "The past simple becomes were developed with the plural subject tools."],
  ],
  "Writing : education, technology and society": [
    ["What is the role of a topic sentence?", "To state the main idea of a paragraph", "To introduce an unrelated topic in every sentence", "To replace all supporting evidence", "Supporting sentences develop the main idea announced by the topic sentence."],
    ["Choose the connector: « Online learning is flexible. …, it requires self-discipline. »", "However", "For example only", "Because of followed by a complete sentence here", "However introduces a contrast between the advantage and the requirement."],
  ],
  "Les guerres mondiales et leurs conséquences": [
    ["Pour expliquer un événement historique, il faut distinguer…", "Causes, déroulement et conséquences", "Seulement les noms propres", "Les causes et les conséquences comme des synonymes", "Cette distinction évite notamment de présenter un résultat comme une cause antérieure."],
    ["Quel ordre chronologique est correct ?", "1914, 1918, 1939, 1945", "1939, 1914, 1945, 1918", "1918, 1945, 1914, 1939", "La Première Guerre mondiale précède la Seconde ; ces dates en marquent les bornes habituelles."],
  ],
  "Relations internationales et décolonisation": [
    ["La décolonisation désigne principalement…", "Le processus d’accès des territoires colonisés à l’indépendance", "La création obligatoire d’un empire unique", "La disparition de toutes les relations internationales", "Les indépendances prennent des formes et des rythmes différents selon les territoires."],
    ["Avant d’interpréter un discours sur une indépendance, il faut d’abord…", "Identifier auteur, date, destinataire et contexte", "Le considérer comme un récit neutre par définition", "Ignorer sa date pour éviter tout contexte", "La contextualisation aide à comprendre la position de l’auteur et les enjeux du document."],
  ],
  "Le mouvement national tunisien": [
    ["Pour étudier le mouvement national tunisien, quelle approche est la plus rigoureuse ?", "Relier organisations, revendications, actions et contexte", "Apprendre une date sans examiner les acteurs", "Confondre tous les acteurs et toutes les périodes", "L’explication historique articule acteurs, objectifs, moyens et évolution du contexte."],
    ["Quelle date correspond à l’indépendance de la Tunisie ?", "20 mars 1956", "25 juillet 1957", "14 janvier 2011", "Le 20 mars 1956 marque l’indépendance ; le 25 juillet 1957 correspond à la proclamation de la République."],
  ],
  "Mondialisation et échanges": [
    ["Les flux de la mondialisation comprennent notamment…", "Des biens, des capitaux, des personnes et des informations", "Uniquement des marchandises agricoles", "Uniquement les frontières nationales", "La mondialisation repose sur plusieurs types de circulations entre territoires."],
    ["Une carte montre des flux concentrés entre quelques pôles. Que peut-on en déduire ?", "L’intégration aux échanges est inégale selon les territoires", "Tous les territoires ont exactement le même rôle", "Aucun échange n’existe hors des pôles représentés", "La concentration révèle des contrastes ; elle n’autorise pas à conclure à l’absence de tout autre échange."],
  ],
  "Puissances et contrastes de développement": [
    ["Pourquoi compléter le PIB total par d’autres indicateurs ?", "Il ne décrit pas à lui seul les conditions de vie et leur répartition", "Il mesure directement chaque inégalité individuelle", "Il remplace toute donnée sociale", "Population, revenu par habitant, santé et éducation apportent des informations complémentaires."],
    ["Deux pays ont le même PIB total mais des populations très différentes. Peut-on supposer un même PIB par habitant ?", "Non, il faut rapporter le PIB à la population", "Oui, le nombre d’habitants est sans effet", "Oui, par définition du PIB total", "Le PIB par habitant est le quotient du PIB par la population."],
  ],
  "La Tunisie : population et économie": [
    ["Quel support aide à analyser la répartition des activités économiques en Tunisie ?", "Une carte datée avec légende et indicateurs territoriaux", "Une carte sans échelle ni légende uniquement", "Une seule opinion sans donnée", "Les sources et les indicateurs doivent permettre de comparer les territoires."],
    ["Pour comparer deux régions de tailles démographiques différentes, quel indicateur complète utilement le nombre total d’emplois ?", "Un indicateur rapporté à leur population concernée", "La couleur du nom des régions", "Le nombre d’emplois sans tenir compte d’aucun contexte", "Un indicateur relatif aide à distinguer un effet de taille d’un contraste de situation."],
  ],
  "Préparation et pratique sportive": [
    ["Comment organiser une séance de pratique ?", "Échauffement progressif, travail ciblé, puis retour au calme", "Effort maximal immédiat sans préparation", "Même intensité imposée à tous sans adaptation", "La préparation doit respecter les consignes de l’enseignant et les conditions de pratique."],
    ["Pour suivre une amélioration technique, il faut surtout…", "Comparer des critères observables dans des conditions définies", "Changer de critères à chaque essai sans le noter", "Se baser uniquement sur une impression générale", "Des critères et conditions comparables permettent de suivre une progression."],
  ],
  "Technique et analyse de la performance": [
    ["Une performance sportive peut être analysée selon des dimensions…", "Techniques, tactiques et physiques", "Uniquement esthétiques dans tous les sports", "Uniquement liées au matériel", "L’importance relative de ces dimensions dépend de l’activité pratiquée."],
    ["Un élève veut améliorer sa réception de balle. Quel objectif est observable ?", "Stabiliser sa position et contrôler la balle dans une zone définie", "Être meilleur sans préciser de critère", "Gagner sans observer le geste", "Un objectif technique utile décrit un comportement vérifiable."],
  ],
  "تحليل النص وفهمه": [
    ["ما الذي يدعم تأويلاً للنص؟", "شاهد مناسب من النص مع تفسيره", "رأي لا علاقة له بالنص", "نسخ النص دون تحليل", "يربط التحليل بين الفكرة والشاهد ووظيفته في السياق."],
    ["يعرض نص موقفاً ثم يدحضه. ما السؤال الأنسب لفهم بنائه؟", "كيف انتقل الكاتب من عرض الموقف إلى نقده؟", "كم حرفاً يحتوي العنوان فقط؟", "كيف نستبدل النص بموضوع آخر؟", "تحديد العلاقات بين الأجزاء يبيّن مسار الحجاج وبناء المعنى."],
  ],
  "اللغة والبلاغة": [
    ["ما الخطوة التي تلي تسمية الصورة البلاغية؟", "شرح معناها وأثرها في السياق", "الاكتفاء باسمها دائماً", "حذفها دون تفسير", "لا تكتمل الدراسة البلاغية دون ربط الصورة بالدلالة والأثر."],
    ["في عبارة «العلم نور»، ما العلاقة البلاغية الأوضح؟", "تشبيه بليغ يجعل العلم كالنور في الهداية", "خبر عن مصباح كهربائي فقط", "نفي وجود العلم", "يُشبَّه العلم بالنور مع حذف الأداة ووجه الشبه."],
  ],
  "الإنتاج الكتابي والحجاج": [
    ["ماذا يحتاج المقال الحجاجي؟", "إشكال وحجج منظمة وأمثلة مناسبة", "أمثلة متناقضة بلا تفسير", "خاتمة لا ترتبط بالموضوع", "ينبغي أن تخدم الحجج والأمثلة معالجة الإشكال المطروح."],
    ["إذا عرضت اعتراضاً على موقفك، فما العمل المنهجي؟", "مناقشته والجواب عنه أو تعديل الموقف", "تجاهله مع اعتباره دليلاً لصالحك", "الانتقال إلى موضوع لا علاقة له", "تزيد مناقشة الاعتراضات من دقة الحجاج ووضوح حدوده."],
  ],
  "دراسة النص الأدبي": [
    ["ما الذي يوجّه دراسة نص أدبي؟", "جنسه وبناؤه وصوره وسياقه", "عدد صفحاته وحده", "ثمن الكتاب وحده", "تتضافر هذه العناصر لتفسير الخصائص الأدبية والدلالية للنص."],
    ["عند مقارنة مقطعين أدبيين، ما الإجراء الأنسب؟", "اعتماد معايير مشتركة وشواهد من المقطعين", "وصف مقطع واحد فقط", "الحكم دون قراءة النصين", "المقارنة المنهجية تبرز وجوه التشابه والاختلاف بأدلة قابلة للفحص."],
  ],
  "العقل والاجتهاد": [
    ["ما الذي يميّز التحليل عن مجرد عرض موقف؟", "تفسير المفاهيم والحجج والعلاقات بينها", "تكرار ألفاظ الموقف فقط", "ذكر النتيجة دون تعليل", "التحليل يوضح بناء الموقف وأسس الاستدلال فيه."],
    ["عند دراسة نص عن الاجتهاد، ما البداية المنهجية؟", "تحديد إشكاله ومفاهيمه قبل مناقشة حججه", "إصدار حكم قبل فهمه", "حذف السياق والاكتفاء بعنوانه", "يسبق الفهم المنظم للنص مناقشة أطروحته وحدودها."],
  ],
  "القيم والإنسان والمجتمع": [
    ["دراسة قيمة اجتماعية تقتضي…", "تحديد معناها وعلاقتها بسلوك الإنسان ومسؤوليته", "فصلها عن أي سياق أو ممارسة", "استبدال التعليل بتكرار اللفظ", "يتضح معنى القيمة من مفاهيمها وتطبيقاتها وعلاقتها بالمسؤولية."],
    ["إذا استشهد متعلم بنص، فما المطلوب لتوظيفه في الحجاج؟", "تفسير وجه ارتباطه بالفكرة المدافَع عنها", "ذكره دون أي رابط", "اعتباره جواباً لكل الأسئلة", "لا يكفي إيراد الشاهد؛ بل يجب بيان دلالته ووظيفته في الاستدلال."],
  ],
};

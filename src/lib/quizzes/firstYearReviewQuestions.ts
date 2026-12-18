import type { RawQuestion } from "./types";

// Each line contains the question, correct answer, two distractors and an optional justification.
const bank: Record<string, string> = {
  "IP Addressing": `
Combien d’adresses contient un /27 ?|32|27|64|Il reste cinq bits pour les adresses du bloc.
Quel masque correspond à /26 ?|255.255.255.192|255.255.255.128|255.255.255.224
Quel est le réseau de 192.168.1.70/26 ?|192.168.1.64|192.168.1.70|192.168.1.128
Quelle est la diffusion de 192.168.1.64/26 ?|192.168.1.127|192.168.1.126|192.168.1.128
Combien d’hôtes en adressage classique dans un /28 ?|14|16|30
Quel préfixe divise un /24 en quatre blocs égaux ?|/26|/25|/28
Quelle adresse appartient à 10.0.0.64/26 ?|10.0.0.95|10.0.0.63|10.0.0.128
Vers 10.0.1.5 depuis 10.0.0.5/24, que faut-il utiliser ?|Une passerelle|Une diffusion locale|Une liaison directe dans le même sous-réseau
Que désignent les bits du préfixe ?|Le réseau|Le port TCP|L’adresse MAC`,
  DHCP: `
Quel message du serveur propose un bail ?|Offer|Discover|Decline
Que définit la durée du bail ?|La période de validité de la configuration attribuée|Le délai d’une résolution DNS|La durée d’une requête HTTP
Comment transmettre une demande DHCP à un serveur sur un autre réseau ?|Avec un relais DHCP|Avec une zone DNS inverse|Avec un alias DNS
Un client s’attribue 169.254.x.x. Que vérifier ?|La réception d’une offre DHCP|Le cache du navigateur|La taille du disque
Quel paramètre fourni par DHCP permet d’atteindre les réseaux distants ?|La passerelle par défaut|Le nom du poste|Le TTL DNS
Pourquoi réserver une adresse pour une imprimante ?|Pour proposer la même adresse lors des demandes de bail|Pour rendre l’imprimante publique|Pour modifier son adresse MAC
Après une offre, quel message envoie le client pour demander le bail ?|Request|Discover|Offer
Après acceptation de la demande, quel message confirme le bail ?|Acknowledge|Discover|Decline
Quel protocole transporte les messages DHCPv4 ?|UDP|TCP|ARP`,
  Routage: `
Quelle route représente la route IPv4 par défaut ?|0.0.0.0/0|255.255.255.255/32|127.0.0.0/8
Pour 10.4.5.7, quelle route est la plus spécifique ?|10.4.5.0/24|10.4.0.0/16|10.0.0.0/8
Que désigne le prochain saut ?|L’équipement auquel transmettre le paquet|Le serveur DNS|Le port TCP de destination
En l’absence de route compatible ou de route par défaut, que fait un routeur ?|Il abandonne le paquet|Il le retransmet vers toutes les interfaces|Il change son adresse source
Quel champ sert principalement à choisir la route IP ?|L’adresse IP de destination|L’adresse MAC d’origine|Le port TCP source
Pourquoi le TTL est-il décrémenté à chaque routeur ?|Pour limiter la circulation en cas de boucle|Pour raccourcir le préfixe IP|Pour conserver l’adresse de diffusion
Quel préfixe représente une route vers un hôte IPv4 précis ?|/32|/24|/0
Vers 10.8.4.9, quelle route correspond ?|10.8.4.0/24|10.8.3.0/24|10.8.40.0/24
Quel type de route est saisi explicitement par un administrateur ?|Route statique|Route dynamique|Route apprise par diffusion DNS`,
  VLAN: `
Un port d’accès relie normalement un terminal à combien de VLAN de données ?|Un|Deux|Tous
La diffusion du VLAN 10 traverse-t-elle directement le VLAN 20 ?|Non, les domaines de diffusion sont distincts|Oui, sur tout commutateur|Oui, si les VLAN ont le même masque
Quel standard étiquette couramment les trames sur une liaison trunk ?|IEEE 802.1Q|DNS|DHCP
Que faut-il configurer pour que deux VLAN communiquent ?|Le routage inter-VLAN|Un alias DNS uniquement|Le même identifiant pour les deux VLAN
Le VLAN fonctionne localement mais pas entre deux commutateurs. Que vérifier ?|Qu’il est autorisé sur le trunk|La taille du disque|L’horloge des navigateurs
Quel équipement peut router entre VLAN ?|Un commutateur de niveau 3|Un concentrateur non administré|Un serveur DHCP seul
Où configurer un VLAN sur le port d’un poste dépourvu de marquage ?|Sur le port d’accès du commutateur|Dans le DNS du poste|Dans l’enregistrement DHCP du poste
Une liaison ne doit transporter que les VLAN 10 et 20. Que régler ?|La liste des VLAN autorisés|Le nom des postes|La route par défaut sur tous les terminaux`,
  DNS: `
Quel enregistrement associe un nom à une adresse IPv4 ?|A|AAAA|MX
Quel enregistrement associe un nom à une adresse IPv6 ?|AAAA|A|TXT
Quel enregistrement indique un serveur de réception de courrier ?|MX|PTR|AAAA
À quoi sert le TTL d’une réponse DNS ?|À fixer sa durée de cache|À attribuer le port web|À chiffrer le nom
Quel serveur possède les données d’origine d’une zone ?|Un serveur faisant autorité|Le navigateur client|Un relais DHCP
Quel code DNS indique qu’un nom n’existe pas ?|NXDOMAIN|HTTP 404|DHCP NAK
Quel enregistrement crée un alias vers un autre nom ?|CNAME|A|MX
Le résolveur donne une ancienne IP et le serveur autorité la nouvelle. Quelle cause vérifier ?|Un cache encore valide|Une adresse MAC dupliquée|Le serveur DHCP
Quel enregistrement sert à une résolution inverse ?|PTR|A|MX`,
  Firewall: `
Quel attribut distingue HTTPS de SSH sur une même adresse ?|Le port de destination|La taille du fichier|Le nom du poste
Quel service correspond habituellement à TCP 443 ?|HTTPS|DHCP|DNS classique
Quelle politique limite les flux au strict nécessaire ?|Autoriser les besoins explicites et refuser le reste|Tout autoriser|Tout refuser incluant les services requis
Un pare-feu avec suivi de connexion s’appuie sur quoi pour reconnaître une réponse ?|L’état de connexion|Le nom DNS du premier utilisateur|La couleur d’un port
Pourquoi limiter l’administration à un réseau dédié ?|Pour limiter les sources autorisées|Pour remplacer les identifiants|Pour désactiver les journaux
Quels champs décrivent une règle de filtrage suffisamment précise ?|Source, destination, protocole et service|Nom seul du serveur|Heure seule de connexion
Quel élément consulter pour expliquer un refus ?|Les journaux et la règle appliquée|Le cache d’images|Le numéro de série du clavier
Quels tests valident une règle ?|Un flux autorisé et un flux refusé|Un redémarrage uniquement|Un flux autorisé uniquement
Pour publier HTTPS sans publier SSH, que faire ?|Autoriser 443 et restreindre 22|Autoriser tous les ports|Autoriser seulement 22`,
  "Algèbre linéaire": `
Que vaut 2(1,3)+(4,−1) ?|(6,5)|(5,6)|(6,7)
Résolvez x+y=5 et x−y=1.|x=3, y=2|x=2, y=3|x=4, y=1
Quel est le déterminant de la matrice de lignes (2,1) et (3,4) ?|5|11|8|2×4−1×3=5.
Un déterminant non nul indique quoi ?|La matrice carrée est inversible|Elle a deux colonnes identiques|Elle a une ligne nulle
Les vecteurs (1,2) et (2,4) sont-ils indépendants ?|Non, le second vaut le double du premier|Oui, car ils sont non nuls|Oui, car leurs coordonnées diffèrent
A est de taille 2×3 et B de taille 3×4. Quelle taille a AB ?|2×4|3×3|4×2
Quel est le rang de la matrice de lignes (1,2) et (2,4) ?|1|2|0
Quelle opération d’élimination conserve les solutions ?|Ajouter à une équation un multiple d’une autre|Supprimer tous les seconds membres|Modifier seulement un coefficient au hasard
Que vaut le produit scalaire de (1,2) et (3,4) ?|11|10|7`,
  "Analyse réelle": `
Quelle est la limite de x² quand x tend vers 2 ?|4|2|0
Quand f est-elle continue en a ?|Quand la limite existe et vaut f(a)|Dès que f(a) est non nul|Quand la limite diffère de f(a)
Pourquoi la valeur absolue n’est-elle pas dérivable en 0 ?|Les pentes unilatérales diffèrent|Elle n’est pas définie en 0|Elle a une asymptote en 0
Que vaut la dérivée de 3x² en x=2 ?|12|6|24
Quelle est la limite de (x²−1)/(x−1) quand x tend vers 1 ?|2|0|1|Pour x différent de 1, le quotient vaut x+1.
Quelle implication est vraie ?|Dérivabilité implique continuité|Continuité implique toujours dérivabilité|Discontinuité implique dérivée nulle
Quelle est la dérivée de x³−x ?|3x²−1|3x²−x|x²−1
Si f′(x)>0 sur un intervalle, que peut-on déduire ?|f y croît strictement|f est constante|f y décroît
Quelle est la limite de 1/x quand x tend vers +∞ ?|0|1|+∞`,
  Probabilités: `
Quel est le complémentaire d’un événement de probabilité 0,3 ?|0,7|0,3|1,3
Si A et B sont indépendants et P(A)=0,4 et P(B)=0,5, que vaut P(A∩B) ?|0,2|0,9|0,4
Si P(A∩B)=0,15 et P(B)=0,5, que vaut P(A sachant B) ?|0,3|0,075|0,35
Que signifie que A et B sont disjoints ?|Leur intersection est vide|Leurs probabilités sont identiques|Leur union est toujours certaine
Quelle est l’espérance d’une variable valant 0 ou 4 avec probabilités égales ?|2|4|0
Que change généralement un tirage sans remise ?|La composition restante de l’urne|Le nombre d’objets déjà tirés|La couleur de l’objet déjà tiré
Si P(A)=0,3, P(B)=0,4 et P(A∩B)=0,1, que vaut P(A∪B) ?|0,6|0,7|0,8
Quel résultat correspond à un événement certain ?|1|0|0,5
Quelle probabilité correspond à deux piles lors de deux lancers indépendants d’une pièce équilibrée ?|1/4|1/2|3/4`,
  Statistiques: `
Quelle est la moyenne de 2, 4 et 9 ?|5|4|6
Quelle est la médiane de 1, 3, 9 et 11 ?|6|3|9
Quel est le mode de 2, 2, 3, 8 et 9 ?|2|3|9
Quelle est l’étendue de 3, 4 et 12 ?|9|12|15
Quel indicateur central résiste généralement mieux à une valeur extrême ?|La médiane|La moyenne|L’étendue
On ajoute 5 à toutes les observations. Que devient l’écart-type ?|Il reste identique|Il augmente de 5|Il est multiplié par 5
Que signifie un écart-type nul ?|Toutes les observations sont égales|La moyenne est nécessairement nulle|La médiane ne correspond à aucune valeur
Quel graphique convient à une distribution quantitative continue ?|Un histogramme|Un diagramme de classes|Un arbre binaire
Que représente la fréquence relative d’une modalité ?|Son effectif divisé par l’effectif total|Son effectif multiplié par la moyenne|Le rang du premier élément`,
  "Suites & séries": `
Quel est le quatrième terme de 3, 6, 12, … ?|24|18|15
Quelle est la raison de la suite géométrique 12, 6, 3, … ?|1/2|−6|2
Quel est le cinquième terme d’une suite arithmétique qui commence à 3 avec un pas de 2 ?|11|13|10
Quelle est la somme de 1+1/3+1/9+… ?|3/2|4/3|3
Vers quoi tend 1/n quand n augmente ?|0|1|L’infini
Une série peut-elle converger si son terme général ne tend pas vers zéro ?|Non|Toujours|Seulement si tous ses termes sont positifs
Que vaut 1+2+3+4 ?|10|6|14
Quelle est la limite de (1/2)ⁿ ?|0|1/2|1
Que désigne une somme partielle ?|La somme d’un nombre fini de termes initiaux|Le produit de tous les termes|La limite de la suite des termes`,
  Intégrales: `
Quelle est une primitive de 6x ?|3x²|6x²|3x
Quelle est l’intégrale de 1 entre 2 et 7 ?|5|7|9
Quelle est l’intégrale de x entre 0 et 2 ?|2|4|1
Que vaut l’intégrale de f de a à a ?|0|f(a)|a
Que devient une intégrale si on inverse les bornes ?|Elle change de signe|Elle est mise au carré|Elle reste toujours positive
Quelle est une primitive de x² ?|x³/3|2x|x³
Que vaut l’intégrale de x sur [−1,1] ?|0|1|2|La fonction est impaire et l’intervalle est symétrique.
Quelle propriété permet de découper un intervalle d’intégration ?|L’additivité par rapport aux bornes|La commutativité de la dérivation|L’invariance par mise au carré
Pourquoi l’intégrale d’une fonction positive est-elle positive ou nulle ?|Elle mesure une aire au-dessus de l’axe|Toute intégrale est positive|Elle ignore les bornes`,
  "Tri & recherche": `
Quel prérequis impose la recherche dichotomique ?|Une collection ordonnée selon le critère de recherche|Des valeurs toutes distinctes|Des indices commençant à un
Quel est son ordre de coût en nombre de comparaisons ?|O(log n)|O(n²)|O(n log n)
Dans [2,5,8,12,14], quel élément compare-t-elle en premier ?|8|5|12
Quel tri place chaque valeur dans un préfixe déjà ordonné ?|Tri par insertion|Tri par fusion|Recherche séquentielle
Que garantit la stabilité d’un tri ?|L’ordre relatif des éléments de même clé|Le tri sur place|Exactement n comparaisons
Combien de comparaisons fait un parcours linéaire si la valeur est absente de n éléments ?|n|0|log₂(n)
Quelle étape du tri fusion combine deux listes déjà triées ?|La fusion|Le choix du pivot|La recherche séquentielle
Dans un tableau vide, que doit renvoyer une recherche ?|Une indication d’absence|Toujours le premier indice|Une valeur arbitraire présente
Quel tri choisit à chaque étape le minimum restant ?|Tri par sélection|Tri par fusion|Tri rapide`,
  Graphes: `
Quel conteneur utilise naturellement un parcours en largeur ?|Une file|Une pile|Un entier seul
Quand marquer un sommet pour éviter plusieurs insertions dans la file ?|Lors de son ajout|Après la fin du parcours|Après l’avoir visité deux fois
Sur un graphe non orienté, comment une arête entre deux sommets contribue-t-elle aux degrés ?|Une unité à chaque extrémité|Deux unités à l’arrivée seule|Aucune unité
Quel parcours trouve les distances minimales dans un graphe non pondéré ?|Parcours en largeur|Parcours en profondeur systématiquement|Parcours aléatoire
Quel stockage convient souvent à un grand graphe peu dense ?|Liste d’adjacence|Matrice dense complète|Chaîne sans voisins
Dans A–B–C, quelle est la distance de A à C ?|2|1|3
Qu’est-ce qu’une composante connexe ?|Un ensemble maximal de sommets reliés par des chemins|Tous les sommets de même degré|Un ensemble n’ayant jamais d’arêtes
Dans un graphe orienté, A→B entraîne-t-il B→A ?|Non|Toujours|Oui dès qu’il y a deux sommets
Quelle représentation permet de tester une arête par accès direct à la case (i,j) ?|Matrice d’adjacence|Pile de parcours|File de sommets`,
  Complexité: `
Quel est l’ordre d’un seul parcours d’un tableau ?|O(n)|O(n²)|O(log n)
Quel est l’ordre de deux boucles imbriquées de n itérations chacune ?|O(n²)|O(n)|O(log n)
Quel est le terme dominant dans 3n²+5n+7 ?|n²|n|1
Si le coût est proportionnel à n², que fait un doublement de n ?|Il multiplie le coût par quatre|Il multiplie le coût par deux|Il laisse le coût inchangé
Quel ordre décrit une taille divisée par deux à chaque étape ?|O(log n)|O(n³)|O(n²)
Quel est l’espace auxiliaire d’un second tableau de n cases ?|O(n)|O(1)|O(log n)
Quel scénario correspond au pire cas ?|Le coût maximal parmi les entrées de taille n|Le coût d’une seule entrée arbitraire|Le coût minimal parmi les entrées
Quel ordre est asymptotiquement inférieur à O(n²) ?|O(n log n)|O(n³)|O(2ⁿ)
Un algorithme fait n opérations puis 3 opérations fixes. Quel est son ordre ?|O(n)|O(n³)|O(1)`,
  Récursivité: `
Quel rôle joue le cas de base ?|Terminer une branche d’appels|Relancer un appel identique|Augmenter la profondeur minimale
Si f(0)=0 et f(n)=n+f(n−1), que vaut f(3) ?|6|3|9
Quel est un cas de base usuel de la factorielle ?|0! = 1|0! = 0|1! = 2
Que provoque f(n) appelant f(n) sans condition ?|Une récursion qui ne termine pas normalement|Un tri automatique|Une amélioration de la complexité
Où un appel non terminé conserve-t-il habituellement son contexte ?|Dans la pile d’appels|Dans un fichier externe|Dans une table de routage
Quand le cas de base est n=0, quelle précaution faut-il prendre avec f(n−2) ?|Gérer les valeurs impaires, par exemple avec un cas de base à n=1|Supprimer tout cas de base|Toujours augmenter n
Quelle profondeur de pile prévoir pour n appels imbriqués ?|O(n)|O(1)|O(n²)
Comment inverser une chaîne récursivement en séparant tête et queue ?|Inverser la queue puis ajouter la tête|Ajouter la tête à la chaîne intacte|Perdre chaque dernière lettre
Quel est le cas de base naturel pour compter récursivement les éléments d’une liste ?|La liste vide|La liste d’un million d’éléments|La liste triée`,
  Arbres: `
Comment appelle-t-on un nœud sans enfant ?|Une feuille|Une arête|Un parent
Quel parcours d’un arbre binaire de recherche produit des clés croissantes ?|Infixe|Préfixe systématiquement|Par niveaux systématiquement
Avec une racine de valeur 8, vers quel côté rechercher 6 ?|À gauche|À droite|Ni à gauche ni à droite
Combien d’arêtes possède un arbre de 7 nœuds ?|6|7|8
Quel ordre suit le parcours préfixe ?|Racine, gauche, droite|Gauche, racine, droite|Gauche, droite, racine
Quel coût a la recherche dans un arbre de recherche équilibré ?|O(log n)|O(n²)|O(n log n)
Quelle structure aide à parcourir un arbre par niveaux ?|Une file|Un compteur seul|Une variable booléenne
Quel cas peut rendre la recherche linéaire ?|Un arbre dégénéré en chaîne|Un arbre équilibré complet|Un arbre d’un seul nœud
À quelle profondeur se trouve la racine avec la convention où elle est au niveau zéro ?|0|1|2`,
  "Processus & threads": `
Quel état est habituellement propre à chaque thread ?|Sa pile d’exécution|Tout l’espace d’adressage du processus|Le fichier exécutable entier
Que partagent habituellement les threads d’un même processus ?|L’espace d’adressage|La même pile|Le même compteur ordinal
Que signifie qu’un processus est prêt ?|Il peut être exécuté et attend le processeur|Il attend nécessairement une entrée réseau|Il a terminé
Quel événement rend souvent un processus bloqué ?|Une entrée-sortie en attente|L’addition de deux entiers en registre|La lecture de son identifiant
Que sauvegarde un changement de contexte ?|L’état nécessaire à la reprise, notamment les registres|Le contenu complet du disque|Toutes les réponses DNS
À quoi sert l’ordonnanceur ?|À décider quelle tâche prête utiliser le processeur|À changer les permissions d’un fichier|À définir les adresses IPv4
Deux threads écrivent sans protection le même compteur. Quel risque existe ?|Une mise à jour perdue|La duplication certaine du processus|La perte inévitable du fichier exécutable
Pourquoi attendre la terminaison des threads avant de lire le résultat final ?|Pour garantir qu’ils ont terminé leurs calculs|Pour vider automatiquement le disque|Pour convertir leurs piles en fichiers
Quel mécanisme facilite les échanges entre deux processus isolés ?|Un canal IPC|Le partage implicite de toutes les variables locales|La pile d’un autre thread`,
  "Mémoire virtuelle": `
Quel est le rôle d’une table de pages ?|Associer des pages virtuelles à des cadres physiques|Trier les fichiers|Attribuer des ports réseau
Avec des pages de 4096 octets, quel déplacement a l’adresse 4100 ?|4|4096|1
Avec des pages de 4096 octets, quelle est la page de l’adresse 8200 en numérotation à partir de zéro ?|2|8|3
Quel élément de l’adresse est conservé lors de la traduction de page ?|Le déplacement dans la page|Toujours le numéro de cadre|Le numéro de processus
Quel composant met en cache les traductions récentes ?|Le TLB|Le DNS|Le système de fichiers
Peut-on écrire dans une page mappée en lecture seule ?|Non, une vérification des droits l’empêche|Oui, si le cadre est en RAM|Oui dès que le TLB connaît la page
Que peut faire le système si une page valide est absente de la RAM ?|Charger la page puis reprendre l’exécution|Réinitialiser automatiquement tous les processus|Ignorer toujours l’accès
Pourquoi deux processus peuvent-ils utiliser la même adresse virtuelle sans accéder au même octet ?|Leurs mappings virtuels peuvent différer|La RAM n’est jamais partagée|Les deux processus utilisent le même espace virtuel global
Quel coût peut engendrer un défaut de page nécessitant une lecture sur disque ?|Un délai nettement plus élevé qu’un accès mémoire|Un accès toujours plus rapide|Aucun délai supplémentaire`,
  "Systèmes de fichiers": `
Quel type de chemin commence par / sur Linux ?|Absolu|Relatif|Uniquement un chemin temporaire
Quel droit est nécessaire pour traverser un répertoire ?|Exécution sur le répertoire|Écriture sur tous les fichiers|Lecture de tous les fichiers
Que signifie le droit 640 sur un fichier ?|Propriétaire lecture-écriture, groupe lecture, autres aucun droit|Tout le monde lit et écrit|Propriétaire exécute seul
Que stocke notamment une entrée de répertoire ?|Une association entre un nom et une entrée de fichier|Un bail DHCP|Le contenu de toute la partition
Quel lien peut pointer vers un chemin inexistant ?|Un lien symbolique|Un fichier ordinaire contenant des octets seul|Un lien physique créé vers un identifiant absent
Que fait le journal d’un système de fichiers ?|Il aide à récupérer un état cohérent après une interruption|Il chiffre automatiquement tout le disque|Il attribue des adresses IP
Quel élément est une métadonnée d’un fichier ?|Son propriétaire|Le texte qu’il contient|Le premier mot d’un document
Pourquoi deux fichiers de même nom sont-ils possibles ?|Ils peuvent se trouver dans deux répertoires différents|Le nom ne fait jamais partie du chemin|Le système ignore toujours le nom
Que désigne le répertoire représenté par deux points ?|Le parent|La racine dans tous les cas|Le répertoire courant`,
  Synchronisation: `
À quoi sert un verrou autour d’une section critique ?|À garantir l’exclusion mutuelle|À accélérer automatiquement toutes les opérations|À créer un nouveau processus
Quels accès faut-il protéger pour incrémenter un compteur partagé ?|La lecture, le calcul et l’écriture|Seulement le calcul local|Seulement l’affichage
Que signifie un interblocage ?|Des tâches s’attendent mutuellement sans progresser|Une tâche utilise moins de mémoire|Un thread se termine normalement
Quelle règle réduit le risque d’interblocage avec plusieurs verrous ?|Acquérir les verrous dans un ordre commun|Changer l’ordre aléatoirement|Garder tous les verrous indéfiniment
Une sémaphore initialisée à 3 autorise au plus combien d’acquisitions simultanées ?|3|1|0
Quels threads doivent prendre le même verrou ?|Ceux qui protègent la même ressource partagée|Tous les threads d’un système|Uniquement ceux qui ne partagent rien
Quel problème peut survenir lors d’un accès partagé non protégé ?|Une condition de course|Une suppression automatique des fichiers|Une résolution DNS invalide
Quel choix réduit la contention ?|Limiter le verrou à la section qui en a besoin|Verrouiller tout le programme systématiquement|Ne jamais libérer le verrou
Pourquoi vérifier à nouveau un prédicat après le réveil d’une attente conditionnelle ?|Parce que l’état partagé peut avoir changé|Parce que le disque a été formaté|Parce que le compilateur change la valeur du verrou`,
  "Modèle relationnel": `
À quoi sert une clé primaire ?|À identifier une ligne de façon unique|À trier physiquement chaque table|À remplacer toutes les clés étrangères
Où placer la clé du client dans une relation Client–Commande de type un-à-plusieurs ?|Dans Commande|Uniquement dans Client sous forme de liste de commandes|Dans un index indépendant
Comment modéliser une association plusieurs-à-plusieurs ?|Avec une table d’association|Avec une seule colonne contenant tous les identifiants|Avec une clé sans contrainte
Quelle contrainte vérifie qu’une référence vise un enregistrement valide ?|La clé étrangère|La longueur du nom de table|Le tri croissant
Une clé primaire peut-elle contenir plusieurs attributs ?|Oui, elle peut être composée|Non, jamais|Uniquement si la table a une seule ligne
Que représente un tuple ?|Une ligne de la relation|Une table complète|Une requête enregistrée
Quel attribut est le meilleur identifiant d’une commande parmi ces choix ?|Un identifiant unique de commande|Le prénom du client|L’année seule
Deux clients portent le même nom. Que garantit une clé primaire client_id ?|Ils peuvent être distingués|Ils doivent fusionner|Leur nom devient nécessairement unique
Comment modéliser un attribut obligatoire en SQL ?|Avec NOT NULL|Avec ORDER BY|Avec LEFT JOIN`,
  "SQL avancé": `
Quelle fonction compte toutes les lignes d’un groupe ?|COUNT(*)|SUM(*)|ORDER BY
Quelle clause groupe les commandes par client ?|GROUP BY client_id|WHERE client_id|ORDER BY client_id uniquement
Quelle expression remplace un total NULL par 0 ?|COALESCE(total, 0)|COUNT(total, 0)|HAVING(total, 0)
Quelle jointure retourne uniquement les correspondances ?|INNER JOIN|LEFT JOIN|FULL OUTER JOIN
Quelle clause filtre les lignes avant l’agrégation ?|WHERE|HAVING|GROUP BY
Quel résultat donne une jointure cartésienne de tables de 3 et 4 lignes ?|12 lignes|7 lignes|4 lignes
Comment trier du montant le plus élevé au plus bas ?|ORDER BY montant DESC|GROUP BY montant ASC|WHERE montant DESC
Comment conserver uniquement les clients ayant plus de trois commandes après regroupement ?|HAVING COUNT(*) > 3|ORDER BY COUNT(*) > 3|WHERE COUNT(*) > 3 après GROUP BY
COUNT(colonne) compte-t-il les valeurs NULL de cette colonne ?|Non|Oui, toujours|Seulement après ORDER BY`,
  Normalisation: `
Quel problème la normalisation cherche-t-elle à réduire ?|Les redondances et anomalies de mise à jour|La taille de tous les identifiants|Le nombre d’utilisateurs
Une colonne contient une liste de numéros dans une même cellule. Quel principe est en cause ?|Des valeurs atomiques en première forme normale|La limitation des clés étrangères|La création des index
Avec clé (étudiant, cours), que représente étudiant → nom_étudiant ?|Une dépendance portant sur une partie de la clé|Une dépendance sur toute la clé|Une absence de dépendance
Pourquoi séparer Client et Commande ?|Pour enregistrer les données propres au client une seule fois|Pour supprimer les commandes|Pour interdire les jointures
Quel exemple illustre une anomalie de suppression ?|Perdre le nom d’un cours en effaçant sa dernière inscription|Trier les inscriptions par date|Ajouter une clé étrangère
Quelle condition faut-il préserver lors d’une décomposition ?|La possibilité de reconstruire les données sans produire de lignes parasites|Le nom des anciennes colonnes uniquement|Le nombre exact de fichiers sur disque
Quel objet relie généralement les tables normalisées ?|Une clé étrangère|Un alias DNS|Un TTL
Une information répétée change dans une seule ligne. Quel risque apparaît ?|Une incohérence de mise à jour|Une suppression de toutes les tables|Une normalisation automatique
Dans une table de prêts, où ranger l’adresse de l’adhérent ?|Dans Adherent|Dans chaque ligne de Pret|Dans une colonne de la table Livre`,
  Transactions: `
Quelle commande confirme les modifications ?|COMMIT|ROLLBACK|SELECT
Quelle commande annule les modifications non validées ?|ROLLBACK|SELECT|ORDER BY
Quelle propriété regroupe débit et crédit dans une seule unité ?|Atomicité|Ordonnancement alphabétique|Déduplication
Quel phénomène lit des données modifiées mais non validées par une autre transaction ?|Lecture sale|Indice dense|Jointure externe
Quelle propriété indique qu’un commit survit à une panne correctement gérée ?|Durabilité|Atomicité seulement|Projection
Dans un virement, pourquoi regrouper débit et crédit ?|Pour permettre de valider ou d’annuler les deux ensemble|Pour éviter toute clé primaire|Pour interdire les lectures
À quoi sert un point de sauvegarde ?|À revenir partiellement en arrière dans une transaction|À supprimer tous les index|À rendre les requêtes non transactionnelles
Que signifie l’isolation dans ACID ?|Contrôler les effets des opérations concurrentes|Séparer les tables sur des machines différentes|Rendre les clés secrètes
Quel ordre est logique pour un virement transactionnel ?|Début, débit et crédit, puis validation|Validation, puis début et débit|Débit, suppression du journal, puis validation`,
  NoSQL: `
Quel modèle convient à une recherche directe d’une session par identifiant ?|Clé-valeur|Graphe obligatoire|Tableur sans index
Quel modèle convient à l’exploration de relations d’amitié ?|Graphe|Clé-valeur sans liens|Fichier image
Que stocke typiquement une base documentaire ?|Des documents à structure hiérarchique|Uniquement des pixels|Uniquement des ports réseau
Pourquoi fixer une expiration sur des sessions ?|Pour supprimer automatiquement les sessions anciennes|Pour fixer la longueur d’une requête SQL|Pour créer un second identifiant
Que faut-il analyser avant de choisir un modèle ?|Les requêtes attendues et les garanties nécessaires|Seulement la couleur de l’interface|Le nom du premier utilisateur
Que signifie la dénormalisation ?|Introduire des copies de données pour faciliter certains accès|Supprimer toutes les données répétées|Interdire les lectures
Quel risque crée une copie dénormalisée mal synchronisée ?|Des valeurs contradictoires entre copies|Un cache toujours plus rapide|La disparition automatique des identifiants
Peut-on conclure que toutes les bases NoSQL offrent les mêmes transactions ?|Non, cela dépend du produit et du modèle|Oui, toujours|Oui, si elles utilisent JSON
Quel modèle privilégier si le besoin principal est une traversée de chemins ?|Un graphe|Une liste sans relations|Une table de clés sans relations`,
  "Types, conditions et boucles en Python": `
Quel est le type de 3 / 2 en Python 3 ?|float|int|str|L’opérateur / effectue une division réelle. Ici, le résultat vaut 1.5.
Que vaut 7 // 2 ?|3|3.5|4|L’opérateur // renvoie le quotient arrondi vers le bas.
Que vaut 7 % 2 ?|1|3|0|7 = 2 × 3 + 1. L’opérateur % donne le reste.
Quel opérateur teste l’égalité ?|==|=|!=|== compare, = affecte une valeur et != teste une différence.
Quelle est la valeur de bool(0) ?|False|True|None|Zéro est interprété comme faux dans une condition.
Combien de fois for i in range(4) exécute-t-il son corps ?|4|3|5|range(4) produit 0, 1, 2 et 3.
Que fait break dans une boucle ?|Il quitte la boucle la plus interne|Il saute seulement l’itération courante|Il quitte toutes les fonctions du programme|Le programme poursuit son exécution après le bloc de la boucle quittée.
Que fait continue dans une boucle ?|Il passe à l’itération suivante|Il arrête la boucle|Il recommence la fonction|Le reste du corps de l’itération courante est ignoré.
Que vaut list(range(1,8,3)) ?|[1, 4, 7]|[1, 4, 7, 10]|[1, 3, 6]|On part de 1, on ajoute 3 à chaque étape et on s’arrête avant la borne 8.`,
  "Listes et dictionnaires en Python": `
Que vaut [4,5,6][0] ?|4|5|6
Quelle méthode ajoute un élément à la fin d’une liste ?|append|keys|get
Que vaut [1,2,3,4][1:3] ?|[2, 3]|[1, 2, 3]|[2, 3, 4]
Que renvoie d.get('x', 0) si x est absente ?|0|Une erreur KeyError|La première clé
Que retourne len({'a': 1, 'b': 5}) ?|2|6|5
Quelle expression parcourt les couples clé-valeur de d ?|d.items()|d.keys()|d.values()
Que fait d['a'] = 4 si 'a' existe déjà ?|Elle remplace la valeur associée|Elle ajoute une deuxième clé identique|Elle supprime la clé
Sur un dictionnaire, que teste 'a' in d ?|La présence de la clé 'a'|La présence de la valeur 'a'|Le nombre total de clés
Quelle expression copie superficiellement une liste a ?|a.copy()|b = a|len(a)`,
  "Fonctions et fichiers en Python": `
Quel mot-clé renvoie une valeur à l’appelant ?|return|print|yield from dans tous les cas
Quel mode ouvre un fichier pour lecture sans le modifier ?|r|w|a
Quel mode écrase un fichier existant à l’ouverture ?|w|r|a
Que fait strip() sur une ligne ?|Retire les blancs au début et à la fin|Supprime chaque caractère intérieur|Convertit le texte en entier
Quelle exception int('abc') provoque-t-il ?|ValueError|KeyError|IndexError
Quel est l’intérêt de passer le chemin de fichier en paramètre ?|Réutiliser la fonction avec différents fichiers|Imposer un seul chemin global|Fermer le fichier avant de le lire
Une fonction ne contient aucun return explicite. Que renvoie-t-elle ?|None|0|False
Quelle expression permet de lire le fichier ligne par ligne ?|for ligne in fichier|for ligne in len(fichier)|int(fichier)
Quel mécanisme permet de traiter une conversion invalide ligne par ligne ?|try et except ValueError autour de la conversion|Un return avant toute lecture|Un assert qui arrête tout le programme`,
  "Classes, objets et constructeurs en Java": `
Quel mot-clé instancie habituellement un objet ?|new|class|import
Quel type de retour déclare un constructeur Java ?|Aucun|void obligatoirement|Object
Que désigne this dans une méthode d’instance ?|L’objet courant|La classe mère|La variable locale la plus récente
Quel intérêt présente un champ private ?|Contrôler les accès et les modifications via la classe|Rendre le champ global|Empêcher son initialisation
Deux objets distincts possèdent le même champ d’instance solde. Que modifie un dépôt dans le premier ?|Son propre solde|Les deux soldes automatiquement|Uniquement le solde du second
Quel membre est associé à la classe plutôt qu’à une instance ?|Un membre static|Un paramètre de constructeur|Un champ d’instance private
Deux constructeurs ont des listes de paramètres différentes. Comment nomme-t-on ce mécanisme ?|Surcharge|Redéfinition|Héritage multiple
Quand est-il pertinent de vérifier un invariant initial ?|Dans le constructeur|Après avoir publié un objet invalide|Uniquement lors de l’arrêt du programme
Quelle méthode traduit une opération métier pour un compte ?|deposer(montant)|setToutSansControle()|System.exit(0)`,
  "Interfaces et polymorphisme en Java": `
Quel mot-clé relie une classe à une interface qu’elle réalise ?|implements|extends une classe concrète uniquement|instanceof
Que garantit une interface dans le code appelant ?|Un contrat de méthodes utilisables|La même implémentation partout|La même valeur de retour pour tous les objets
Que permet le polymorphisme ?|Appeler la même méthode via un type commun avec des comportements différents|Supprimer tous les objets à l’exécution|Forcer toutes les classes à avoir le même état
Si une variable de type Mesure contient un objet Thermometre, quelle version de lire() est appelée ?|Celle de Thermometre|Toujours celle d’un autre type Mesure|Aucune, car Mesure est une interface
Quelle annotation documente et contrôle une redéfinition ?|@Override|@Deprecated|@SuppressWarnings
Une classe Java peut-elle implémenter plusieurs interfaces ?|Oui|Non|Uniquement si elles n’ont aucun nom
Pourquoi déclarer une List plutôt qu’une ArrayList quand seul le contrat importe ?|Pour pouvoir changer d’implémentation plus facilement|Pour forcer l’accès au champ interne du tableau|Pour empêcher tout ajout
Que doivent faire les classes concrètes avec les méthodes abstraites de l’interface ?|Les implémenter ou hériter d’une implémentation valide|Toujours les supprimer|Les convertir en champs
Comment vérifier le polymorphisme d’une List<Mesure> ?|Y placer deux implémentations et appeler lire() sur chacune|Remplacer la liste par une chaîne|Utiliser uniquement deux références vers le même objet`,
  "Collections et gestion des exceptions en Java": `
Quel type conserve une séquence ordonnée pouvant contenir des doublons ?|List|Set|Map
Quel type associe des clés à des valeurs ?|Map|Set|Throwable
Que renvoie add sur un Set si un élément égal est déjà présent ?|false|Une taille doublée|Une exception obligatoire
Quelle exception Integer.parseInt peut-il lancer pour abc ?|NumberFormatException|ArithmeticException pour division par zéro|NullPointerException dans tous les cas
À quoi sert finally ?|À exécuter un traitement de fin même en cas d’exception, normalement|À ignorer tout traitement en cas d’erreur|À créer une collection
Pourquoi préférer catch(NumberFormatException) à catch(Exception) ici ?|Pour traiter précisément les conversions invalides|Pour rendre toutes les exceptions silencieuses|Pour convertir la chaîne en entier automatiquement
Comment connaître le nombre d’éléments d’une liste ?|liste.size()|liste.length() systématiquement|liste.keys()
Quel principe doivent respecter equals et hashCode pour les clés d’une structure de hachage ?|Des objets égaux doivent avoir le même code de hachage|Les objets égaux doivent avoir des codes différents|Le code de hachage remplace toujours equals
Que devient un doublon lors d’un ajout dans une ArrayList ?|Il reste présent comme élément supplémentaire|La liste l’ignore|Il déclenche toujours une exception`,
  "Modélisation et programmation linéaire": `
Que sont x et y lorsqu’ils représentent les quantités produites ?|Des variables de décision|Des résultats fixes|Des unités de mesure
Quelle fonction maximise un profit unitaire de 5 et 4 ?|5x+4y|5+4|4x+5y
Quelle contrainte impose une capacité de 12 avec des durées 2 et 1 ?|2x+y≤12|2x+y≥12|x+2y≤12
Le point (3,5) satisfait-il 2x+y≤12 ?|Oui, 11≤12|Non, 13>12|Oui car 3+5=12
À quoi sert x≥0 ?|Exclure une quantité négative|Imposer que x soit strictement positif|Imposer que x soit entier
Quelle expression est linéaire ?|2x+5y|xy|x²+y
Que faire si les lots sont indivisibles ?|Contraindre les quantités à être entières|Supprimer les contraintes de capacité|Imposer que l’objectif vaille zéro
Quelle distinction existe entre réalisable et optimal ?|Un point réalisable respecte les contraintes, un optimum a la meilleure valeur réalisable|Tout point réalisable est optimal|Un optimum peut ignorer les contraintes
Pourquoi indiquer les unités dans une contrainte ?|Pour vérifier que seuls des termes compatibles sont additionnés|Pour transformer une inégalité en égalité|Pour forcer toutes les valeurs à être égales`,
  "Méthode du simplexe et interprétation des résultats": `
Quelle forme équivalente représente x+y≤4 avec un écart ?|x+y+s=4 et s≥0|x+y−s=4 et s≥0|x+y+s=4 et s<0
Que vaut l’écart de x+y≤4 au point (2,1) ?|1|0|3
Que signifie un écart nul ?|La contrainte est saturée|La contrainte est violée|La fonction objectif vaut zéro
Au point (2,2), que vaut 3x+2y ?|10|8|12
Quelle construction permet de résoudre graphiquement un cas à deux variables ?|Comparer les sommets réalisables de la région|Évaluer seulement l’origine|Comparer uniquement les coefficients de coût
À quoi correspond un pivot du simplexe ?|Un échange entre une variable de base et une variable hors base|Une suppression de toutes les contraintes|Une inversion du sens de l’objectif
Quel résultat signale que les contraintes sont incompatibles ?|Aucune solution réalisable|Objectif constant|Optimum multiple
Quand une maximisation est-elle non bornée ?|Quand on peut améliorer l’objectif sans limite en restant réalisable|Quand la meilleure solution vaut zéro|Quand il existe deux optima
Deux sommets adjacents maximisent la même fonction linéaire. Que peut-on conclure pour le segment qui les relie ?|Tous ses points sont optimaux|Aucun point intermédiaire n’est optimal|Seul son milieu est réalisable`,
  "Problèmes de transport et d’affectation": `
Que représente le coefficient cᵢⱼ dans un modèle de transport ?|Le coût unitaire entre i et j|La quantité expédiée|La demande totale
Que représente la somme des expéditions d’une ligne ?|Le total envoyé par un dépôt|Le total reçu par un magasin|Le coût fixe d’un véhicule
Que représente la somme des expéditions d’une colonne ?|Le total reçu par une destination|Le total expédié par tous les dépôts|La distance moyenne
Avec 20 unités envoyées à un coût unitaire de 2, quel est le coût ?|40|22|10
Quand un problème classique de transport est-il équilibré ?|Quand l’offre totale égale la demande totale|Quand tous les coûts sont égaux|Quand chaque dépôt dessert un seul magasin
Dans un modèle d’affectation binaire, que signifie xᵢⱼ=1 ?|L’agent i est affecté à la tâche j|La tâche n’a aucun agent|Le coût est toujours égal à un
Quelle contrainte impose une affectation unique pour chaque agent ?|La somme de sa ligne vaut 1|La somme de sa ligne vaut 0|Toutes les variables de sa ligne valent 1
L’offre dépasse la demande. Quel dispositif peut équilibrer le modèle ?|Une destination fictive pour l’excédent|Un nouveau dépôt de capacité positive|L’effacement de tous les coûts
Comment vérifier une solution de transport ?|Contrôler les capacités, les demandes, la non-négativité et le coût|Calculer le coût sans vérifier les quantités|Vérifier seulement le dépôt ayant la plus grande capacité`,
};

export function additionalFirstYearQuestions(chapter: string): RawQuestion[] {
  return (bank[chapter] ?? "").trim().split("\n").filter(Boolean).map(row => {
    const [prompt, answer, wrong1, wrong2, explanation] = row.trim().split("|");
    return [prompt, answer, wrong1, wrong2, explanation ?? answer];
  });
}

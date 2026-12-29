# R16 B · serveur local StudyVerify

## Démarrage

Depuis la racine du dépôt, reprendre l'environnement CPU Python 3.12 et les neuf poids MiniLM décrits dans [REPRODUCTION.md](../REPRODUCTION.md). Installer les dépendances à jour dans un environnement dédié. Pour la réponse réelle, prévoir Ollama local avec qwen2.5:1.5b déjà disponible.

~~~powershell
python -m pip install -r livraison/requirements.txt
python taches.py mcp
~~~

Le processus attend les messages JSON-RPC d'un client MCP sur stdin. Stdout est réservé au protocole. Configurer l'hôte pour lancer le Python de cet environnement avec les arguments taches.py et mcp, répertoire de travail à la racine du dépôt. Ne pas exposer ce processus sur le réseau.

## Démonstration sans appel de modèle génératif

~~~powershell
python -m pytest tests/test_mcp.py -v
python -m pytest tests/test_droits.py -v
~~~

Le premier fichier exécute les six cas CH9 et lance le serveur de production avec le client du SDK. Le second exerce notamment une réponse réussie via stdio avec un producteur fictif et teste l'adaptateur Ollama avec transport HTTP simulé. Aucun commutateur de simulation n'est accessible aux clients du serveur de production.

Exemples d'arguments dans un hôte MCP :

~~~json
{"question":"Quel est le rôle du DOM ?","k":3,"role":"public"}
~~~

pour rechercher, puis pour repondre :

~~~json
{"question":"Quel est le rôle du DOM ?","role":"public"}
~~~

Un refus ou une question de clarification indique le manque. Une indisponibilité du modèle produit une erreur MCP. Les clés F1, F2… correspondent aux seuls extraits autorisés. Les citations inconnues sont écartées. Pour les affirmations sous le seuil de recouvrement lexical de 0,6, signaler conserve le texte avec avertissement et retirer le supprime. Si rien ne reste, le serveur refuse. Un contrôle lexical ne certifie pas la vérité d'une affirmation.

## Frontière de confiance

- Le rôle est déclaré, sans authentification du déclarant. Le plafond interne du CH9 n'autorise pas confidentiel. Un client autorisé à lancer le processus peut demander interne. Pour un hôte non fiable, imposer public dans la configuration serveur.
- Le catalogue réel est limité aux 17 documents publics DEV. Aucun accès à la base étudiante, aux imports personnels ou aux sessions web. Les espaces privés sont exclus. L'isolation des couples utilisateur/matière dans le filtre est éprouvée sur des données fictives. L'espace est fixé côté serveur et ne se transmet pas dans un outil.
- Index en mémoire par rôle et instance, préfiltrage avant extraction et contrôle des résultats avant restitution ou génération. Redémarrer le processus si les droits changent. Aucun cache MCP partagé avec les fichiers scientifiques.
- B1 scientifique conserve MiniLM dense, k=5, P0 et contexte 4096. Le service pédagogique réutilise la recherche, applique k_max=20, limite les extraits publiés à 1500 caractères plus ellipse éventuelle et utilise le générateur structuré local du backend (température 0, contexte 8192). Ses sorties ne mesurent pas B1. Aucun fournisseur distant de secours.

## Vérification

Dans une copie de travail séparée pour préserver les journaux :

~~~powershell
python livraison/secrets_ch9.py --courant
python taches.py tout --recherche-seule
python -m pytest tests/ livraison/test_bloc_a.py -q
~~~

Le workflow reproduit ces contrôles sur push et pull_request. Les poids proviennent de la révision épinglée et sont vérifiés avant usage. La référence livraison/reference_dev.json est la mesure du Bloc A. Elle ne sert jamais de résultat à taches.py. Toute mise à jour de référence exige une justification explicite.

Les seuils sont arrondis au centième inférieur après soustraction de 2/53 et doivent rester à moins de 0,05 de la mesure. Le contrôle de reproduction compare en plus chaque métrique à la référence à 0,01 près, avec même configuration scientifique, même partition et même effectif.

Pour auditer aussi l'historique accessible, exécuter python livraison/secrets_ch9.py sans option. Le code 1 attendu sur les anciennes valeurs fictives est conservé. La CI vérifie les fichiers courants. Aucun masquage des alertes historiques, aucune réécriture. Les analyses de secrets excluent les données d'évaluation protégées. Ne jamais fournir de clés à un client MCP.

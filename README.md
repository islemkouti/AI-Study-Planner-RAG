# AI Study Planner • StudyVerify

AI Study Planner aide les élèves et les étudiants à organiser leurs révisions, suivre leur progression et explorer une orientation. StudyVerify permet d’interroger les documents d’une matière et de retrouver les passages associés aux réponses.

Ce dépôt regroupe l’application et le mini-projet RAG de piste B. Les dossiers de travail privés, les bases de données et les prédictions individuelles de l’évaluation finale ne sont pas nécessaires à l’exécution DEV.

## Parcours dans le dépôt

| Besoin | Fichiers |
|---|---|
| Interface et administration | src/app, src/components et src/lib |
| Comptes, catalogue et stockage relationnel | prisma/schema.prisma, migrations et seed.ts |
| Orientation et ressources | data/onet, scripts, docs, data/revision |
| Service documentaire | rag_backend/app, tests et requirements-dev.txt |
| Expériences reproductibles DEV | taches.py, config.yaml, corpus, livraison, tests |
| Résultats recalculables | resultats, configurations et journal des expériences |
| Études historiques et mesures agrégées | science/README.md |
| Redistribution et confidentialité | docs/SOURCES.md, corpus/LICENCES.md, corpus/ATTRIBUTIONS.md |

## 1. Application

L’espace étudiant comprend l’authentification et la configuration du cursus, le tableau de bord, les disponibilités, les examens, le calendrier, les matières et chapitres, la bibliothèque, les quiz, les révisions, le suivi et les messages. Les modules d’orientation utilisent notamment les intérêts RIASEC et les profils de spécialités. Les scripts de préparation O*NET et d’évaluation restent dans scripts/. Les réponses personnelles aux enquêtes doivent rester hors Git.

L’administration comporte la gestion des utilisateurs, des matières, des contenus pédagogiques, des messages, des témoignages, des quiz et de l’orientation. Certaines fonctions comme la planification assistée, le courriel et les connexions tierces dépendent d’un fournisseur configuré séparément. N’envoyez jamais les documents du cours ni des données personnelles à ces fournisseurs.

### Installation sur Windows

Prérequis locaux de référence : Node.js 24, npm, CPython 3.12 x64, PostgreSQL 18 et Ollama. Utiliser un environnement Python pour l’application et un autre pour les mesures. Depuis la racine du clone, dans PowerShell, vérifier que python pointe vers CPython 3.12. Remplacer python par son chemin complet si nécessaire.

~~~powershell
python -c "import sys; assert sys.version_info[:2]==(3,12)"
npm.cmd ci
npm.cmd run db:generate
# Bibliothèque complète de l’application uniquement. Ne pas utiliser pour indexer DEV.
python scripts/recuperer_supports.py --installer
python -m venv rag_backend/.venv
& .\rag_backend\.venv\Scripts\python.exe -m pip install -r rag_backend/requirements-dev.txt
& .\rag_backend\.venv\Scripts\python.exe -m pip check
~~~

Sur une installation neuve uniquement, créer une base dédiée vide et un utilisateur PostgreSQL autorisé sur cette base. Définir DATABASE_URL dans un fichier .env local à partir du modèle vierge, sans écraser une configuration existante. Choisir des valeurs locales pour ADMIN_EMAIL et ADMIN_PASSWORD si l’initialisation du catalogue est souhaitée. Vérifier le nom de la base et les migrations avant toute écriture. Ne pas réinitialiser une base existante.

~~~powershell
npx.cmd prisma migrate status
# Seulement pour la nouvelle base identifiée et après vérification
npx.cmd prisma migrate deploy
npm.cmd run db:seed
~~~

Le serveur Next.js authentifie l’étudiant et vérifie son accès à la matière. Il relaie au backend un jeton serveur et un identifiant de périmètre. Configurer un même STUDYVERIFY_INTERNAL_TOKEN aléatoire sur les deux processus. Ne jamais le préfixer par NEXT_PUBLIC. Lancer les deux processus depuis le même environnement privé ou fournir les mêmes variables à chaque console. Node peut lire .env, mais il faut également fournir les variables au processus Python. Ne pas exposer FastAPI sur le réseau.

~~~powershell
$env:STUDYVERIFY_URL='http://127.0.0.1:8000'
$env:NEXT_PUBLIC_APP_URL='http://127.0.0.1:3000'
$env:NEXT_PUBLIC_EVIDENCE_INSPECTOR='1'
$env:STUDYVERIFY_LLM_PROVIDER='ollama'
$env:OLLAMA_BASE_URL='http://127.0.0.1:11434'
$env:OLLAMA_MODEL='qwen2.5:1.5b'
$env:STUDYVERIFY_EMBEDDING_MODEL_PATH=(Resolve-Path rag_backend/.model-cache/miniLM).Path
$env:STUDYVERIFY_DATA_DIR=Join-Path $env:LOCALAPPDATA 'StudyVerify/documents'
if (-not $env:STUDYVERIFY_INTERNAL_TOKEN) { throw 'Fournir le jeton serveur en mémoire avant le lancement' }
$api=Start-Process -FilePath (Resolve-Path rag_backend/.venv/Scripts/python.exe).Path -WorkingDirectory (Resolve-Path rag_backend).Path -ArgumentList '-B -m uvicorn app.lab:app --host 127.0.0.1 --port 8000' -WindowStyle Hidden -PassThru
npm.cmd run lint
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1
~~~

Préparer au préalable MiniLM et Ollama comme indiqué à la section suivante. Vérifier /health sur le port 8000 puis /auth sur 3000. Utiliser un compte de test sans données personnelles. Pour les opérations courantes, éviter de relancer les migrations et le seed. Le backend et les index ne doivent pas être accessibles directement depuis un navigateur extérieur.

### Fonctionnement de StudyVerify

Import PDF, DOCX ou TXT → extraction et localisation → passages → index dense et lexical → classement → contexte → réponse avec sources, clarification ou refus. La page StudyVerify utilise la recherche hybride pour Ask My Courses. Le mode de comparaison des profils est séparé. Evidence Inspector contrôle la présence d’une citation au bon endroit et ouvre le texte d’origine. Ce contrôle ne juge pas le sens. Le cas applicatif C4-11.4 reste un faux refus lié à une mauvaise sélection de phrase.

## 2. Reproduire les mesures scientifiques DEV

Utiliser un clone d’essai, car les commandes réécrivent les sorties courantes et complètent le journal. Aucun serveur PostgreSQL ou Next.js n’est exigé pour les mesures. Node et les dépendances React/TypeScript restent requis pour le banc de l’inspecteur.

~~~powershell
npm.cmd ci
python -m venv .venv
. .\.venv\Scripts\Activate.ps1
python -m pip install -r livraison/requirements.txt
python -m pip check
python recuperer_dev.py --installer .
if ($LASTEXITCODE) { throw 'Vérifier les huit PDF DEV et leurs empreintes' }
python reconstituer_dev.py
if ($LASTEXITCODE) { throw 'Échec de reconstruction du fichier DEV' }
python -c "import json,yaml; from huggingface_hub import snapshot_download; r=yaml.safe_load(open('config.yaml',encoding='utf8'))['representation']; snapshot_download(r['encodeur'],revision=r['revision'],allow_patterns=list(json.load(open('livraison/minilm.json'))),local_dir='rag_backend/.model-cache/miniLM')"
$env:STUDYVERIFY_EMBEDDING_MODEL_PATH=(Resolve-Path rag_backend/.model-cache/miniLM).Path
ollama list
~~~

Ollama doit répondre en boucle locale. Si nécessaire installer qwen2.5:1.5b depuis le registre officiel puis vérifier que le digest correspond à rag_backend/app/profile_contract.py. La commande refuse un modèle différent. Le script de récupération s’en tient aux huit sources MIT DEV, refuse les changements de contenu et ne remplace pas les fichiers existants. Les neuf textes MDN sont décrits dans les attributions. Les droits d’utilisation et les restrictions de partage sont détaillés dans docs/SOURCES.md.

~~~powershell
python taches.py tout
~~~

Cette commande reconstruit les index DEV, calcule les métriques de recherche et les ablations, vérifie l’apport technique d’Evidence Inspector puis lance les 70 générations DEV B1 avec Ollama. Elle ne rejoue ni les autres générations historiques, ni la classification, ni les annotations humaines, ni TEST. Les chiffres de génération peuvent varier malgré la graine et la température fixées.

| Commande | Fonction |
|---|---|
| python taches.py index | Reconstruire les index |
| python taches.py eval | Mesurer la recherche depuis les index locaux |
| python taches.py ablation | Comparer les variantes de recherche |
| python taches.py tout --recherche-seule | Vérification rapide sans inférence générative |
| python taches.py inspecteur | Banc technique après indexation |
| python taches.py generation | Rejeu B1 DEV après indexation |
| python taches.py mcp | Serveur stdio pour client MCP |

Les variantes scientifiques sont B0 sans recherche, B1 MiniLM et FAISS, B2 BM25 et B3 hybride avec fusion RRF. B0 sert de témoin de génération et n’a pas de métriques de recherche. Les ablations de recherche du kit comprennent B1, B2, B3 et D10. L’encodeur multilingue produit 384 dimensions. Le découpage de référence utilise 800 caractères et 120 de recouvrement. Le top cinq est envoyé à Qwen2.5:1.5b avec P0, température 0, graine 42, contexte 4096 et sortie maximale 512 tokens. B3 utilise deux listes de profondeur 40 et RRF 60.

## 3. Vérification et interprétation

~~~powershell
python -m pytest tests/ livraison/test_bloc_a.py -q
python livraison/secrets_ch9.py --courant
Push-Location rag_backend
& .\.venv\Scripts\python.exe -B -m unittest discover -s tests -v
Pop-Location
~~~

Les tests du serveur MCP comprennent la découverte réelle par stdio et les outils rechercher et repondre. Le rôle maximal est interne et le plafond de résultats est 20. Ces limites sont propres au serveur pédagogique. Les tests applicatifs réels de modèle sont optionnels et emploient uniquement des données fictives. Voir livraison/MCP.md et livraison/BLOC_C.md.

Le workflow vérifie les nouveaux fichiers lors des push et pull requests. La CI rapide exclut les générations Ollama. Le kit sur 53 questions donne 0,849057 de rappel à cinq, 0,717191 de MRR et 0,761726 de nDCG à dix pour B1. Les seuils sont 0,81, 0,67 et 0,72. La convention historique sur 50 cas alignés donne 0,88 de rappel à cinq. Ces dénominateurs diffèrent.

Les résultats courants se trouvent dans resultats/metriques.json, ablation.csv, ablation_ecarts.csv, journal_experiences.csv, configurations/ et inspecteur/. L’évaluation initiale de rag_backend/evaluation est antérieure au protocole final. Ne pas la confondre avec R17. Ne jamais publier d’index, de secrets, de données d’enquête, de réponses individuelles ou d’archives privées.

## 4. Limites scientifiques

Sur TEST, B1 obtient 13 bonnes décisions sur 30 contre 7 pour B0 et 14 pour B3. Le candidat B1 a été choisi sur DEV avant TEST. Une décision d’écart ne démontre aucune supériorité générale. B1 s’abstient dans 10 des 17 cas où il dispose de toutes les preuves. La classification améliorée réussit 5 cas sur 15. Ces chiffres décrivent une évaluation historique, pas une promesse de performance.

Trois documents sources publics figuraient dans l’historique du dépôt avant la clôture et ont aussi servi à l’évaluation réservée. La séparation concerne leur exclusion des traitements de réglage et la protection des références et sorties. Elle ne garantit pas la confidentialité passée de ces supports. La revue était individuelle avec assistance IA. Les données et résultats privés ne sont pas nécessaires à la reproduction DEV.

## Reconstruction des documents

Le paquet de diffusion conserve les offsets des 34 citations MIT et une recette par plages de caractères pour les trois réponses MIT extractives dans corpus/questions.dev.json. Le fichier utilisable corpus/questions.json est produit localement après récupération des PDF et installation des dépendances scientifiques. Son SHA-256 doit correspondre à corpus/integrite.json. Les 37 extraits MDN restent attribués sous la licence des textes. Les documents de la bibliothèque applicative et les références scientifiques DEV ont deux procédures de récupération séparées. Les fichiers téléchargés restent locaux. Ne pas republier les extraits reconstitués. Les PDF présents dans les commits historiques y restent accessibles. La récupération ne confère aucun droit de redistribution supplémentaire.

# StudyVerify RAG

StudyVerify est accessible dans le menu étudiant à l’adresse `/studyverify`. Next.js vérifie la session et la matière avant de transmettre les opérations au service FastAPI. Le backend stocke l’index FAISS, les passages extraits et la dernière analyse dans `.studyverify-data/`, par étudiant et par matière. Les fichiers d’origine servent à l’extraction, et la consultation affiche les passages extraits. Les corpus privés restent côté serveur.

## Démarrage local

Utilise Python 3.12 ou version ultérieure. Depuis `projetnextnermin`, lance Next.js avec `npm.cmd run dev` dans PowerShell. Dans un second terminal, ouvre `rag_backend`.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --env-file ..\.env
```

Les deux services lisent la configuration dans `projetnextnermin/.env`. Choisis la même valeur aléatoire pour `STUDYVERIFY_INTERNAL_TOKEN` et fais correspondre `STUDYVERIFY_URL` au port choisi. Avec `STUDYVERIFY_LLM_PROVIDER="groq"`, StudyVerify utilise `GROQ_API_KEY` pour les questions et l’analyse, avec `GROQ_MODEL="openai/gpt-oss-20b"` par défaut. Next.js utilise `GEMINI_API_KEY` et `GEMINI_MODEL` pour le chat, le planning, les quiz IA et les résumés. Si tu sélectionnes `STUDYVERIFY_LLM_PROVIDER="gemini"`, StudyVerify utilise `STUDYVERIFY_GEMINI_API_KEY` si elle est renseignée, puis `GEMINI_API_KEY` par défaut.

Sur le poste du projet, le modèle d’embeddings a déjà été téléchargé. Tu peux le charger depuis le dossier local avec la commande suivante avant de lancer Uvicorn.

```powershell
$env:STUDYVERIFY_EMBEDDING_MODEL_PATH = (Resolve-Path ".\.model-cache\miniLM").Path
```

Utilise un seul processus Uvicorn pour ce stockage local. FastAPI reste lié à l’adresse locale. Une configuration sans jeton sert aux tests directs en mémoire.

## Génération locale avec Ollama

Vérifie que le modèle est installé avec `ollama list`. Au besoin, installe-le avec `ollama pull qwen2.5:7b`. Laisse l’application Ollama ouverte, ou lance `ollama serve` si le service est arrêté.

Dans `projetnextnermin/.env`, renseigne ces paramètres et redémarre Uvicorn.

```dotenv
STUDYVERIFY_LLM_PROVIDER="ollama"
OLLAMA_BASE_URL="http://127.0.0.1:11434"
OLLAMA_MODEL="qwen2.5:7b"
```

Ollama répond aux questions et analyse les contradictions. Sentence Transformers, FAISS et BM25 continuent de retrouver les passages. Avec l’adresse locale ci-dessus, les extraits restent sur la machine. Pour revenir à Gemini dans StudyVerify, sélectionne `STUDYVERIFY_LLM_PROVIDER="gemini"` et redémarre Uvicorn.

Pour comparer les mesures d’Ollama à celles de Gemini, utilise un dossier de sortie dédié.

```powershell
.\.venv\Scripts\python.exe -m evaluation.evaluate --live --output evaluation/results-ollama
```

## Essai dans l’application

1. Connecte-toi comme étudiant, ouvre **StudyVerify RAG** puis choisis une matière.
2. Importe deux PDF, DOCX ou TXT. Dans un premier document, écris « Le protocole DHCP utilise UDP. ». Dans le second, écris « Le protocole DHCP utilise TCP. ».
3. Lance **Analyser les documents**, puis ouvre la contradiction et vérifie ses deux extraits. Tu peux modifier la proposition de révision ou l’annuler. Une confirmation crée une séance dans le planning existant.
4. **Ask My Courses** répond en recherche hybride. Avec le corpus contradictoire, une question demandant de choisir UDP ou TCP peut donner une abstention. Supprime la fiche erronée pour tester la réponse avec le premier document seul.

Les séances confirmées réutilisent `StudySession`. Le code détecte leur origine dans `notes` pour préserver ces séances lors d’une régénération. Aucune migration n’est nécessaire. Les liens des sources peuvent devenir indisponibles après suppression des documents.

## Tests et évaluation

Depuis `rag_backend`, avec l’environnement virtuel installé et le chemin du modèle configuré si nécessaire.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe -m evaluation.evaluate --live
```

La seconde commande produit `evaluation/results/metrics.json` et `evaluation/results/rapport.html`. Le mode sans `--live` mesure seulement le classement de V1 et V2. Le corpus mêle un extrait public du RFC 2131 et des exemples synthétiques annotés dans `evaluation/dataset.json`. Ces mesures décrivent ce petit corpus. La précision des citations compare les extraits aux passages annotés et à leurs repères. Les mesures de génération dépendent du modèle distant et de la latence réseau.

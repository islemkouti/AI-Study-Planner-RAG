# R16 C · reproduction DEV et bonus

Le guide, pages 6–8 et 14, demande une chaîne exécutable, un avant/après et une ablation sur les mêmes cas. Le plafond de bonus est +2 pour l'auteur d'une extension personnelle mesurée. L'attribution des points appartient au professeur.

## Recalcul depuis la racine d'une copie vierge

Utiliser Python 3.12 x64, Node 24 avec npm, les poids MiniLM de REPRODUCTION.md et Ollama local sur 127.0.0.1:11434. Ajouter aux entrées du Bloc A les scripts livraison, tests, config, les modules generation, profiles, profile_contract, profile_guard du backend, les sources TSX de StudyVerify et le verrou npm. Ne pas récupérer les données protégées. Les documents DEV seuls suffisent pour les calculs ci-dessous.

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r livraison/requirements.txt
python -m pip check
npm.cmd ci --no-audit --no-fund
python -c "import json,yaml; from huggingface_hub import snapshot_download; r=yaml.safe_load(open('config.yaml',encoding='utf8'))['representation']; snapshot_download(r['encodeur'],revision=r['revision'],allow_patterns=list(json.load(open('livraison/minilm.json'))),local_dir='rag_backend/.model-cache/miniLM')"
ollama list
python taches.py tout
python -m pytest tests/ livraison/test_bloc_a.py -q
~~~

Si Ollama n'est pas lancé, ouvrir un autre terminal et lancer ollama serve. Si les poids sont absents, ollama pull qwen2.5:1.5b puis contrôler le digest. Un modèle différent bloque le calcul. Ne pas remplacer le digest attendu pour forcer la réussite.

- tout reconstruit les index, mesure l'Inspector et les ablations de recherche, puis rejoue les 70 questions B1. Les résultats courants de recherche sont régénérés et le journal est complété. Toujours travailler dans une copie pour préserver les archives.
- tout --recherche-seule correspond au contrôle automatisé léger sans Ollama ni Node. Il ne certifie pas le rejeu complet.
- Après index ou tout, les commandes python taches.py inspecteur et python taches.py generation permettent un recalcul ciblé. python livraison/demo_mcp.py lance la démo réelle distincte de B1.
- Sorties dans resultats/inspecteur et resultats/generation/<horodatage UTC>. Un répertoire neuf par rejeu, journal JSONL privé écrit au fil des réponses. Les erreurs arrêtent la production du bilan. Ne pas publier les traces. Ne pas interpréter un rejeu partiel comme une évaluation complète.

## Ablation Evidence Inspector

La route historique /ask vérifie déjà à la génération que la clé existe et que la citation figure dans le passage (rag_backend/app/generation.py, answer_question). L'apport étudié ici est la revérification côté lecteur après restitution, sur demande, avec identifiants, diagnostic et accès au contexte. Les défauts injectés simulent une altération ou un décalage de la référence après cette première barrière. Aucun gain de précision du moteur ne peut en être déduit.

Unité : occurrence de preuve DEV littéralement présente dans un fragment C0 au bon document et à la bonne page ou ligne. On prend le premier fragment correspondant. 68 occurrences sur 71, 47 preuves distinctes, 53 questions représentées. Trois extraits non retrouvés mot à mot dans un seul fragment sont exclus et conservés dans le dénominateur de faisabilité. Les observations ne sont donc pas indépendantes.

Le banc compile le composant TSX et le bloc de rendu des réponses de la page réelle. Il rend chaque tour en React avec le drapeau éteint puis allumé. Le chargement du document est simulé par les passages DEV locaux et le gestionnaire de vérification est invoqué programmatiquement. Les réponses de contrôle sont construites avec l'extrait, un renvoi et la référence. Elles ne sont pas des prédictions de Qwen. Le test ne mesure pas le réseau, le navigateur, la persistance, le temps de vérification ou une performance étudiante.

| Indicateur | Sans | Avec |
|---|---:|---:|
| Lien du document | 68/68 | 68/68 |
| Couple document / passage visible | 0/68 | 68/68 |
| Passage consultable dans le tour | 0/68 | 68/68 |
| Confirmation automatique d'exactitude | 0/68 | 68/68 |
| Fausses alertes sur extraits intacts | 0/68 | 0/68 |
| Extrait modifié signalé | 0/68 | 68/68 |
| Passage absent signalé | 0/68 | 68/68 |
| Localisation modifiée signalée | 0/68 | 68/68 |
| Renvoi incohérent signalé | 0/68 | 68/68 |

Les quatre perturbations sont appliquées séparément, en mémoire. L'absence d'alerte dans le témoin décrit la fonctionnalité d'affichage. Un lecteur pouvait déjà vérifier manuellement une citation. Les 272 alertes sur 272 défauts contrôlés ne prédisent pas la fréquence ni la détection des erreurs naturelles. Dans le contre-exemple fictif, une affirmation à 14 h associée à une citation exacte indiquant midi passe le contrôle technique. Toute conclusion sur le soutien sémantique, la confiance, le temps gagné ou la qualité des réponses serait injustifiée.

**Formulation soutenable pour le bonus** — J'ai ajouté à la réponse citée une vérification explicite du passage et de sa localisation. À entrées identiques, 272 incohérences documentaires construites sur DEV sont signalées contre aucune alerte automatique auparavant. Les 68 contrôles positifs passent, mais une citation exacte peut néanmoins contredire la réponse.

## Génération scientifique

B1 seul, dense C0, 5 fragments, Qwen2.5:1.5b, P0 et schéma du module profile_contract. Température 0, seed 42, 4096 tokens, 512 générés au plus, 2 threads. Utilisation de profiles.generate sans filtre expérimental. Les sources S1 à S5 sont dans l'ordre du classement. Les références sont utilisées après la génération uniquement. Le code refuse un autre modèle, une sortie tronquée et une consommation de contexte excessive.

EM et F1 lexical prennent la meilleure variante de chaque question exigeant une réponse (53). Les refus sur ces cas valent zéro. Exactitude des citations : moyenne de la proportion de clés citées désignant un fragment pertinent, sur cas alignables avec citation. Couverture : proportion des preuves retrouvées dans les fragments cités, macro-moyenne sur les 50 cas alignables. Le dénominateur d'exactitude varie selon le nombre de réponses citant une source. L'action doit être cohérente avec le texte. Précision et rappel de l'abstention et de la clarification sont comptés séparément. Un dénominateur nul est rendu par null.

Les 44 annotations humaines R15 restent des observations historiques, liées à leurs sorties originales. Ne pas les transférer automatiquement aux réponses recalculées. La rotation historique de quatre baselines n'est pas relancée. La version logicielle, le contexte d'exécution et l'ordre des appels peuvent influer sur la génération. Seuls les chiffres effectivement obtenus par la commande annoncée doivent être montrés comme reproductibles.

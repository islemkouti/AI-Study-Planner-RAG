# Recommandations d’orientation RIASEC

| Parcours | Informations utilisées | Résultat |
| --- | --- | --- |
| Bac en préparation | Section et six notes d’intérêt | Jusqu’à trois domaines avec des formations du catalogue tunisien pour la section. |
| Bac obtenu | Section, score d’orientation et six notes d’intérêt | Même classement, parmi les formations dont le dernier seuil publié est inférieur ou égal au score saisi. La moyenne reste une information du profil. |
| Cycle ingénieur en première année | Six notes d’intérêt, après les mises en situation | Classement des quatre spécialités du projet. L’étudiant confirme lui-même son choix. |

Le bac compare les préférences relatives de l’élève aux profils de métiers O*NET par similarité cosinus centrée. Les activités sont adaptées à chacune des six sections du bac. Les notes suivent le même ordre RIASEC dans toutes les sections. Le résultat affiche les intérêts communs qui expliquent chaque suggestion. Les domaines regroupent les formations selon leur intitulé, et l’ensemble du catalogue reste consultable. Le classement est calculé dans le navigateur.

Le cycle ingénieur utilise les profils O*NET agrégés dans `data/onet/processed/specialty_interests.csv`. Par défaut, l’application et le script d’évaluation utilisent la similarité cosinus. Avec `RIASEC_MODEL_PATH` renseigné, l’application utilise les coefficients exportés par la régression logistique multiclasse. Cette régression estime la préférence déclarée pour une spécialité.

## Évaluer et entraîner le modèle ingénieur

1. Recueillir des réponses volontaires dans le questionnaire ingénieur. Les six notes et la préférence sont enregistrées dans `data/onet/reponses_etudiants.csv` lorsque l’étudiant accepte de les partager.
2. Depuis `projetnextnermin`, comparer les recommandations aux préférences déclarées avec `python scripts/evaluate-onet.py`.
3. Quand chaque spécialité est représentée dans les ensembles d’entraînement et de test, lancer `python scripts/evaluate-onet.py --train --model-out data/onet/modele-ingenieur.json` avec un nouveau nom de fichier pour chaque export. Le script affiche l’accord global, les résultats par spécialité et la matrice de confusion.
4. Pour charger le modèle évalué, renseigner `RIASEC_MODEL_PATH="data/onet/modele-ingenieur.json"` dans `.env` puis redémarrer Next.js.

Le fichier `reponses_etudiants_exemples_fictifs.csv` sert à essayer le script d’entraînement.

## Évaluer les recommandations du bac

Quand un étudiant accepte de participer avant de voir son résultat, l’application enregistre sa section, ses six notes et son domaine préféré dans `data/onet/reponses_bac.jsonl`. Le fichier reste local et est exclu de Git.

Depuis `projetnextnermin`, lancer `npm run ml:evaluate:bac`. Le rapport affiche, par section, le nombre de préférences qui arrivent en première position et parmi les trois premières. Il compte à part les réponses indécises et les préférences sans formation correspondante dans la section. Le calcul utilise le catalogue de la section avant le filtrage par score, puisque le score d’orientation ne fait pas partie des données recueillies.

Ce rapport mesure l’accord avec les préférences déclarées des participants. Ces contributions fourniront ensuite des exemples pour entraîner et évaluer un modèle supervisé propre au bac.

## Questionnaire du cycle ingénieur

Pour chaque activité, indique à quel point elle t’intéresse. Réponds selon ce que tu aimerais faire, même si tu n’as jamais essayé l’activité. Choisis une seule note par question.

| Note | Niveau d’intérêt |
| --- | --- |
| 1 | Aucun intérêt |
| 2 | Très peu d’intérêt |
| 3 | Peu d’intérêt |
| 4 | Intérêt moyen |
| 5 | Assez d’intérêt |
| 6 | Beaucoup d’intérêt |
| 7 | Très grand intérêt |

1. À quel point aimerais-tu assembler un petit appareil à partir de ses composants ?
2. À quel point aimerais-tu analyser des données pour découvrir la cause d’un problème ?
3. À quel point aimerais-tu imaginer et créer une illustration originale ?
4. À quel point aimerais-tu accompagner une personne qui apprend une nouvelle activité ?
5. À quel point aimerais-tu convaincre un groupe de soutenir une idée que tu proposes ?
6. À quel point aimerais-tu organiser et vérifier les informations dans un tableau de suivi ?

## Correspondance avec les profils de spécialité

| Question | Dimension RIASEC | Colonne dans `specialty_interests.csv` |
| --- | --- | --- |
| 1 | Réaliste | `realiste` |
| 2 | Investigateur | `investigateur` |
| 3 | Artistique | `artistique` |
| 4 | Social | `social` |
| 5 | Entreprenant | `entreprenant` |
| 6 | Conventionnel | `conventionnel` |

Le profil de l’étudiant contient les six notes entières dans l’ordre des questions. Par exemple, `[6, 7, 3, 4, 2, 5]` représente une réponse complète. Une note manquante doit être renseignée avant de calculer la recommandation. Les notes et les profils de spécialité utilisent la même plage numérique, de 1 à 7.

Ce questionnaire est un prototype avec une seule question par dimension. Il reste à vérifier que les étudiants interprètent les questions comme prévu.

# Études scientifiques et résultats

La piste B étudie l’effet de la recherche documentaire sur les décisions d’un assistant étudiant. Le développement s’appuie sur 17 documents sur 24, 70 questions et 35 comparaisons. Les preuves, les réponses reformulées et les variantes sont distinctes. Le protocole individuel a réservé sept documents, 30 questions et 15 comparaisons à la mesure finale.

## Lecture des archives

- R05 compare le modèle seul B0, la recherche vectorielle MiniLM et FAISS B1, BM25 B2 et la fusion RRF des deux retrievers B3. Le modèle commun est Qwen2.5:1.5b via Ollama.
- R06 à R09 étudient le découpage, les représentations, le classement et la recherche hybride.
- R10 à R12 comparent la construction du contexte, les consignes P0 à P2 et les contrôles de sortie.
- R13 à R15 documentent les ablations et la revue humaine ciblée de 44 annotations. Les files prioritaire et critique ont des biais de sélection. Leurs moyennes ne représentent pas la population.
- R16 sépare le profil scientifique de l’application. Evidence Inspector vérifie notamment la localisation textuelle. Le soutien sémantique reste à examiner. La régression applicative C4-11.4 reste documentée comme limite.
- R17 mesure le système choisi avant ouverture des références. Voir les [mesures agrégées](r17-officiel/agregats/summary.csv) et les [comparaisons DEV et TEST](r17-officiel/agregats/comparison.csv).

La métrique principale est la proportion de décisions correctes entre répondre, demander une précision et s’abstenir. B0 obtient 7/30, B1 13/30 et B3 14/30. Le résultat de B3 ne justifie aucune sélection rétrospective. B1 s’abstient même lorsque les preuves sont disponibles. La classification atteint 5/15. Les métriques lexicales de réponse ne mesurent pas toute l’équivalence sémantique. Les métriques de recherche sont sans objet pour B0.

Les CSV reproduisent des sorties historiques. Les sources en .py.txt conservent les chemins et dépendances de l’époque, parfois privés. Elles sont fournies pour lire les méthodes. Seul le parcours DEV du [README](../README.md) est prévu pour un clone autonome. Les agrégats TEST ne permettent pas de rejouer les évaluations. Ne pas fusionner les conventions historiques et pédagogiques.

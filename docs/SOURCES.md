# Provenance et périmètre de diffusion

Le code, les documents pédagogiques, les ressources d’orientation et les résultats n’ont pas une licence commune. Le caractère public de ce dépôt ne constitue pas une autorisation générale de réutilisation.

## Supports du planificateur

La bibliothèque référence 20 fichiers de MIT OpenCourseWare. Le catalogue sources-mit.csv fournit les adresses officielles, les libellés pédagogiques et les empreintes. Les titres du catalogue ne valent pas signature d’auteur. Les PDF déjà présents dans l’historique peuvent être vérifiés par python scripts/recuperer_supports.py. Si un fichier est absent, --installer le récupère depuis MIT et contrôle son empreinte sans écraser une version différente. Ne pas ajouter à Git les téléchargements. Les fichiers sous droits de tiers sans autorisation doivent rester exclus des futurs envois.

MIT OpenCourseWare, Massachusetts Institute of Technology. [Conditions](https://ocw.mit.edu/pages/privacy-and-terms-of-use/) et [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), sauf indication contraire. Conserver crédits et mentions, limiter l’usage au non-commercial, signaler les modifications et respecter le partage à l’identique des adaptations. Vérifier les éléments empruntés à des tiers. Aucun soutien du MIT n’est sous-entendu.

## Corpus scientifique

La reproduction DEV utilise uniquement les 17 entrées de corpus/manifeste.json. Huit fichiers MIT sont vérifiés par recuperer_dev.py. Neuf textes MDN sont des adaptations avec retrait du balisage. Les mentions de version et les crédits par identifiant sont dans [le registre](../corpus/ATTRIBUTIONS.md) et [le CSV](../Attributions-DEV.csv). Les citations de questions.json sont rattachées à leurs sources par doc_id. Respecter les [restrictions documentaires](../corpus/LICENCES.md). La prose MDN est attribuée à Mozilla Contributors, [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) ou version ultérieure selon [les conditions de MDN](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Attrib_copyright_license). Ne pas étendre cette mention aux logos ou aux exemples de code.

Les sept documents réservés à TEST restent hors du manifeste DEV. Trois supports de cours publics présents depuis l’ancien historique de la bibliothèque ont aussi servi à TEST. Aucune garantie de secret antérieur des textes sources. Le protocole repose sur la séparation des familles de documents, la sélection préalable du système et la confidentialité des références de test et des sorties individuelles. Ne pas utiliser toute la bibliothèque comme index d’évaluation. Les agrégats historiques ne donnent pas accès au paquet de test.

## Orientation professionnelle

Ce produit utilise la base O*NET® 31.0 du U.S. Department of Labor, Employment and Training Administration, sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Voir data/onet/raw/Read Me.txt, le [dictionnaire 31.0](https://www.onetcenter.org/dictionary/31.0/csv/) et [la licence O*NET](https://www.onetcenter.org/license_db.html). Les profils, calculs d’intérêts et rapprochements avec les spécialités sont des transformations locales. O*NET® est une marque de l’USDOL/ETA. Ces modifications ne sont ni approuvées ni validées par l’USDOL/ETA. Les réponses étudiantes réelles ne doivent pas être diffusées.

## Modèles et dépendances

MiniLM et Qwen sont obtenus par leurs propres canaux, avec leurs licences respectives. Ne pas publier de poids, caches, index locaux ou secrets de services. Les données de session, exports étudiants, annotations et sauvegardes restent privés.

## Reconstruction des documents

Le paquet de diffusion conserve les offsets des 34 citations MIT et une recette par plages de caractères pour les trois réponses MIT extractives dans corpus/questions.dev.json. Le fichier utilisable corpus/questions.json est produit localement après récupération des PDF et installation des dépendances scientifiques. Son SHA-256 doit correspondre à corpus/integrite.json. Les 37 extraits MDN restent attribués sous la licence des textes. Les documents de la bibliothèque applicative et les références scientifiques DEV ont deux procédures de récupération séparées. Les fichiers téléchargés restent locaux. Ne pas republier les extraits reconstitués. Les PDF présents dans les commits historiques y restent accessibles. La récupération ne confère aucun droit de redistribution supplémentaire.

O*NET 31.0 Database, U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Original data](https://www.onetcenter.org/dictionary/31.0/csv/). See the transformations and exceptions above.

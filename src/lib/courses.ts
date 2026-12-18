import { BAC_COURSES } from "@/lib/bacCurriculum";
import { ENGINEERING_COURSES } from "@/lib/engineeringCurriculum";
import { FIRST_YEAR_COURSES } from "@/lib/firstYearCurriculum";
import { FIRST_YEAR_REVISION_NOTES } from "@/lib/firstYearRevisionNotes";
export type Course = { id: string; subjectId: string; chapter: string; title: string; sections: { title: string; text: string }[] };
export const COURSES: Course[] = [
  ...BAC_COURSES,
  ...ENGINEERING_COURSES,
  ...FIRST_YEAR_COURSES,
  ...FIRST_YEAR_REVISION_NOTES,
  { id: "algo-complexite", subjectId: "algo", chapter: "Complexité", title: "Comprendre le coût d’un algorithme", sections: [
    { title: "Objectif", text: "La complexité décrit comment le nombre d’opérations évolue avec la taille n des données." },
    { title: "Recherche", text: "Parcourir un tableau jusqu’à trouver une valeur demande au plus n comparaisons : O(n). La recherche dichotomique sur un tableau trié divise l’intervalle par deux à chaque étape : O(log n)." },
    { title: "Exercice", text: "Quel est le nombre maximal de comparaisons pour chercher une valeur absente dans 100 éléments par parcours linéaire ? Réponse : 100." },
  ] },
  { id: "maths-lineaire", subjectId: "maths", chapter: "Algèbre linéaire", title: "Vecteurs et combinaisons linéaires", sections: [
    { title: "Vecteur", text: "Dans R², on additionne les coordonnées : (1, 2) + (3, 4) = (4, 6)." },
    { title: "Combinaison linéaire", text: "Avec u = (1, 0) et v = (0, 1), tout vecteur (a, b) s’écrit a·u + b·v." },
  ] },
  { id: "systemes-processus", subjectId: "systemes", chapter: "Processus & threads", title: "Processus et concurrence", sections: [
    { title: "Processus", text: "Un processus est une instance de programme en cours d’exécution. Le système gère ses ressources et son espace mémoire." },
    { title: "Threads", text: "Les threads d’un processus partagent des ressources. L’accès concurrent aux données partagées doit être coordonné pour éviter les incohérences." },
  ] },
  { id: "reseaux-dhcp", subjectId: "reseaux", chapter: "DHCP", title: "Configuration automatique avec DHCP", sections: [
    { title: "Rôle", text: "DHCP fournit des paramètres réseau au client : adresse IP, masque, passerelle et serveurs DNS." },
    { title: "Échange initial", text: "La séquence courante DORA comporte Discover, Offer, Request et Acknowledge. L’adresse est attribuée pour une durée appelée bail." },
  ] },
  { id: "bdd-sql", subjectId: "bdd", chapter: "SQL avancé", title: "Relier des tables avec une jointure", sections: [
    { title: "Clés", text: "Une clé primaire identifie une ligne. Une clé étrangère référence une ligne d’une autre table." },
    { title: "Jointure", text: "SELECT e.nom, m.nom FROM Etudiant e JOIN Matiere m ON e.matiereId = m.id ; La jointure associe les lignes dont les clés correspondent." },
  ] },
  { id: "distribue-replication", subjectId: "ing3-distribue", chapter: "Communication et réplication", title: "Réplication et convergence", sections: [
    { title: "Réplication", text: "Conserver plusieurs copies sur des nœuds distincts peut améliorer la disponibilité et répartir les lectures. Cela impose de gérer leur synchronisation." },
    { title: "Cohérence éventuelle", text: "Les répliques convergent à terme en l’absence de nouvelles écritures. Pendant la propagation, les lectures peuvent observer des versions différentes." },
    { title: "Résilience", text: "Prévoyez des délais maximaux, une gestion des erreurs et des opérations idempotentes pour les requêtes qui peuvent être réessayées." },
  ] },
  { id: "architecture-modules", subjectId: "ing3-architecture", chapter: "Modularité", title: "Responsabilités et interfaces des modules", sections: [
    { title: "Responsabilités", text: "Un module regroupe une responsabilité cohérente. Son interface expose les opérations utilisables sans révéler tous ses détails internes." },
    { title: "Dépendances", text: "Séparez la logique métier, l’accès aux données et la présentation. Des interfaces explicites facilitent le remplacement et les tests des modules." },
  ] },
  { id: "bac-derivees", subjectId: "bac-maths", chapter: "Fonctions et dérivées", title: "Dériver une fonction polynomiale", sections: [
    { title: "Règles", text: "La dérivée de x² est 2x. Celle de ax + b est a. Une somme se dérive terme par terme." },
    { title: "Exemple", text: "Pour f(x) = x² + 3x + 2, on obtient f′(x) = 2x + 3. En x = 1, la pente de la tangente vaut 5." },
  ] },
];

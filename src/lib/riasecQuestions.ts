// Keep activities in the same order as the RIASEC dimensions below.
export const engineeringRiasecActivities = [
  "Monter et tester un équipement, comme un capteur ou un routeur",
  "Enquêter sur un bug ou une coupure réseau pour en trouver la cause",
  "Créer l’interface d’une application ou la présentation visuelle d’un tableau de bord",
  "Apprendre à un utilisateur à se servir d’une application ou à lire ses indicateurs",
  "Présenter deux solutions techniques et convaincre l’équipe de celle à retenir",
  "Vérifier une liste de paramètres réseau ou la qualité d’un fichier de données",
] as const;
export const riasecLevels = [
  "Aucun intérêt", "Très peu d’intérêt", "Peu d’intérêt", "Intérêt moyen",
  "Assez d’intérêt", "Beaucoup d’intérêt", "Très grand intérêt",
];

export const riasecDimensions = ["realiste", "investigateur", "artistique", "social", "entreprenant", "conventionnel"] as const;

export function centerRiasecProfile(values: readonly number[]) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return values.map(value => value - mean);
}

export function validRiasecRatings(ratings: unknown): ratings is number[] {
  return Array.isArray(ratings) && ratings.length === riasecDimensions.length &&
    ratings.every(note => Number.isInteger(note) && note >= 1 && note <= riasecLevels.length);
}

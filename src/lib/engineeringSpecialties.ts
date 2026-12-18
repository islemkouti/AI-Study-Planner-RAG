import { ENGINEERING_ORIENTATION_QUESTIONS } from "@/lib/engineeringOrientationQuestions";
export { ENGINEERING_ORIENTATION_QUESTIONS };
import { Code, Cpu, Database, Network } from "lucide-react";
import { ORIENTATION_QUESTIONS, SPECIALTY_RESULTS, T } from "@/lib/data";

export const ENGINEERING_SPECIALTIES = [
  { id: "genie-logiciel", name: "Génie logiciel", color: T.indigo, icon: Code,
    description: "Concevoir, développer et maintenir des applications fiables, du besoin utilisateur à la mise en production.",
    skills: "Programmation, conception orientée objet, architecture logicielle, tests et qualité.",
    projects: "Applications web et mobiles, API, plateformes et logiciels métier.",
    careers: "Développement logiciel, ingénierie qualité, architecture logicielle avec l’expérience." },
  { id: "systemes-embarques", name: "Systèmes embarqués", color: T.orange, icon: Cpu,
    description: "Associer logiciel et électronique pour piloter des équipements soumis à des contraintes de mémoire, d’énergie ou de temps.",
    skills: "C/C++, microcontrôleurs, électronique numérique, systèmes temps réel et interfaces matérielles.",
    projects: "Objets connectés, capteurs, robotique et contrôle de dispositifs.",
    careers: "Développement embarqué, intégration et validation de systèmes, ingénierie IoT." },
  { id: "business-intelligence", name: "Business Intelligence", color: T.purple, icon: Database,
    description: "Transformer les données d’une organisation en indicateurs compréhensibles pour aider à la décision.",
    skills: "SQL, modélisation des données, intégration ETL, entrepôts de données et visualisation.",
    projects: "Tableaux de bord, suivi des ventes, analyse de performance et reporting.",
    careers: "Développement BI, analyse de données, conseil décisionnel et intégration de données." },
  { id: "reseaux", name: "Réseaux", color: T.teal, icon: Network,
    description: "Concevoir, configurer et exploiter les infrastructures qui permettent aux systèmes de communiquer.",
    skills: "TCP/IP, routage, commutation, administration des systèmes, sécurité et supervision.",
    projects: "Réseaux d’entreprise, interconnexion de sites, services réseau et infrastructures virtualisées.",
    careers: "Ingénierie réseau, administration d’infrastructure, exploitation et sécurité réseau." },
];

export function isEngineeringSpecialty(id: unknown): id is string {
  return typeof id === "string" && ENGINEERING_SPECIALTIES.some(s => s.id === id);
}

export type OrientationQuestion = {
  question: string;
  context?: string;
  theme?: string;
  options: { label: string; detail?: string; specialty: string; icon: typeof Code }[];
};
export function engineeringOrientationSummary(answers: string[]) {
  const expressed = answers.filter(isEngineeringSpecialty);
  const results = ENGINEERING_SPECIALTIES.map(specialty => ({ id: specialty.id, count: expressed.filter(answer => answer === specialty.id).length }));
  const maximum = Math.max(...results.map(result => result.count));
  return { expressed: expressed.length, undecided: answers.length - expressed.length,
    leaders: maximum > 0 ? results.filter(result => result.count === maximum).map(result => result.id) : [] };
}

export function orientationQuestions(profile: string | null): OrientationQuestion[] {
  return profile === "ingenieur" ? ENGINEERING_ORIENTATION_QUESTIONS : ORIENTATION_QUESTIONS;
}

export function validOrientationAnswers(profile: string | null, answers: unknown): answers is string[] {
  const questions = orientationQuestions(profile);
  return Array.isArray(answers) && answers.length === questions.length && questions.every((question, index) => question.options.some(option => option.specialty === answers[index]));
}

export function orientationResults(profile: string | null, answers: string[]) {
  const counts: Record<string, number> = {};
  answers.forEach(a => { counts[a] = (counts[a] ?? 0) + 1; });
  const expressed = engineeringOrientationSummary(answers).expressed;
  if (profile === "ingenieur") return ENGINEERING_SPECIALTIES.map(s => ({ ...s,
    match: expressed ? Math.round(100 * (counts[s.id] ?? 0) / expressed) : 0,
  })).sort((a, b) => b.match - a.match);
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "informatique";
  return (SPECIALTY_RESULTS[top] ?? SPECIALTY_RESULTS.informatique).map(s => ({ ...s, id: top }));
}

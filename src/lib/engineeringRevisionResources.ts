import type { ResourceItem } from "@/lib/resourceTypes";

export type RevisionResource = {
  subjectId: string;
  title: string;
  type: ResourceItem["type"];
  source: string;
  language: "français" | "anglais";
} & (
  | { sourceUrl: string; pdf?: string; content?: never }
  | { content: { prompt: string; correction: string; promptLabel: string; correctionLabel: string }; sourceUrl?: never; pdf?: never }
);

const mit = "https://ocw.mit.edu/courses/";
export const MIT_OCW_TERMS = "https://ocw.mit.edu/pages/privacy-and-terms-of-use/";

function mitPdf(subjectId: string, title: string, type: RevisionResource["type"], file: string, source: string): RevisionResource {
  return { subjectId, title, type, source: "MIT OpenCourseWare", sourceUrl: mit + source, language: "anglais", pdf: `/revision/mit-ocw/${file}.pdf` };
}

export const engineeringRevisionResources: RevisionResource[] = [
  mitPdf("ing2-genie-logiciel-objet", "Interfaces et découplage", "COURS", "interfaces",
    "6-005-elements-of-software-construction-fall-2008/259aaebfa525dbb0878464c24a9735f3_MIT6_005f08_lec08.pdf"),
  mitPdf("ing2-genie-logiciel-objet", "Modéliser un système avec des diagrammes d’états", "TD", "modelisation-td",
    "6-005-elements-of-software-construction-fall-2008/1af22e22e0bb89280bcafe05a5d9bdd1_MIT6_005f08_pset01.pdf"),
  mitPdf("ing2-genie-logiciel-qualite", "Techniques de test et couverture", "COURS", "tests",
    "6-005-elements-of-software-construction-fall-2008/bb64ed26d95558c03ee1fd8fe1ac8548_MIT6_005f08_lec09.pdf"),
  mitPdf("ing3-genie-logiciel-distribue", "Fiabilité et réplication", "COURS", "replication",
    "6-033-computer-system-engineering-spring-2018/8eb16d3628bbd77ee7e8471b9871ec09_MIT6_033S18lec14.pdf"),
  mitPdf("ing2-business-intelligence-sql", "Requêtes SQL et opérations de base", "COURS", "sql",
    "1-264j-database-internet-and-systems-integration-technologies-fall-2013/1b7d13903f410ba76b7be6a26f29ac93_MIT1_264JF13_lect_11.pdf"),
  mitPdf("ing2-business-intelligence-sql", "Exercices de requêtes SQL", "TD", "sql-td",
    "6-830-database-systems-fall-2010/6e4bacb18e87ad0cc76c5af99c5cca10_MIT6_830F10_ps1.pdf"),
  { subjectId: "ing2-business-intelligence-reporting", title: "Visualiser et analyser des données", type: "LIEN",
    source: "MIT OpenCourseWare", language: "anglais", sourceUrl: mit + "res-6-009-how-to-process-analyze-and-visualize-data-january-iap-2012/pages/lectures-and-labs/" },
  mitPdf("ing3-business-intelligence-data-engineering", "Traitement de données en parallèle", "COURS", "bases-paralleles",
    "6-830-database-systems-fall-2010/f1983db565593b752835454dd9d91b62_MIT6_830F10_lec17.pdf"),
  mitPdf("ing2-systemes-embarques-c", "Pointeurs et adressage mémoire en C", "COURS", "pointeurs-c",
    "6-087-practical-programming-in-c-january-iap-2010/d5a4c815a3f931d7efca0f4fb1a7604f_MIT6_087IAP10_lec05.pdf"),
  mitPdf("ing2-systemes-embarques-c", "Exercices corrigés de programmation en C", "TD", "c-td",
    "6-087-practical-programming-in-c-january-iap-2010/97618d2a5c336346313abf9e2934b770_MIT6_087IAP10_assn05_sol.pdf"),
  mitPdf("ing2-systemes-embarques-microcontroleurs", "Entrées-sorties, horloge et conversion analogique-numérique", "TP", "microcontroleurs-tp",
    "2-996-biomedical-devices-design-laboratory-fall-2007/c2d886369f04b6abc8e3102717abfbba_lab_handout_456.pdf"),
  mitPdf("ing3-systemes-embarques-temps-reel", "Interruptions et contraintes de temps réel", "COURS", "temps-reel",
    "6-004-computation-structures-spring-2017/d782552b3a60aead78eb10a927ec558d_7dhuZ6V9tcY.pdf"),
  mitPdf("ing2-reseaux-routage", "Principes du routage et choix des chemins", "COURS", "routage",
    "6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/4811e9e7d2220054ddc36ef7d0b36a55_MIT6_02F12_lec19.pdf"),
  { subjectId: "ing2-reseaux-routage", title: "Adressage IP et tables de routage avec Filius", type: "TP",
    source: "Inria · Hilisit Rx", language: "français", sourceUrl: "https://hilisit.gitlabpages.inria.fr/rx/exo/exo_3c_7.pdf" },
  mitPdf("ing3-reseaux-avance", "Routage dynamique en cas de panne", "COURS", "routage-pannes",
    "6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/9d0036668e836bce5406ab6fb9393086_MIT6_02F12_lec20.pdf"),
];

export const firstYearRevisionResources: RevisionResource[] = [
  mitPdf("reseaux", "Principes du routage et choix des chemins", "COURS", "routage",
    "6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/4811e9e7d2220054ddc36ef7d0b36a55_MIT6_02F12_lec19.pdf"),
  { subjectId: "reseaux", title: "Adressage IP, sous-réseaux et routage", type: "TD", source: "Inria · supports de Rémi Watrigant",
    language: "français", sourceUrl: "https://www-sop.inria.fr/members/Remi.Watrigant/teaching/A212/TP4/TP4.pdf" },
  { subjectId: "reseaux", title: "Adressage IP et tables de routage avec Filius", type: "TP", source: "Inria · Hilisit Rx",
    language: "français", sourceUrl: "https://hilisit.gitlabpages.inria.fr/rx/exo/exo_3c_7.pdf" },
  mitPdf("maths", "Élimination de Gauss et matrices", "TD", "maths-td",
    "18-06sc-linear-algebra-fall-2011/2a96d025346d8845829251cb918caddd_MIT18_06SCF11_Ses1.2prob.pdf"),
  mitPdf("maths", "Élimination de Gauss et matrices · Corrigé", "TD", "maths-td-corrige",
    "18-06sc-linear-algebra-fall-2011/43e6b5f1175983c7220ce471d4a93317_MIT18_06SCF11_Ses1.2sol.pdf"),
  mitPdf("algo", "Exercices d’algorithmique et de structures de données", "TD", "algo-td",
    "6-006-introduction-to-algorithms-fall-2011/e19680b53184ce34c80a665a25efc570_MIT6_006F11_ps2.pdf"),
  mitPdf("systemes", "Mémoire virtuelle · Exercices corrigés", "TD", "systemes-td",
    "6-004-computation-structures-spring-2017/67e3d8a2266d56cf9ca5c2a496aa353b_vm_answers.pdf"),
  mitPdf("bdd", "Requêtes SQL et opérations de base", "COURS", "sql",
    "1-264j-database-internet-and-systems-integration-technologies-fall-2013/1b7d13903f410ba76b7be6a26f29ac93_MIT1_264JF13_lect_11.pdf"),
  mitPdf("bdd", "Exercices de requêtes SQL", "TD", "sql-td",
    "6-830-database-systems-fall-2010/6e4bacb18e87ad0cc76c5af99c5cca10_MIT6_830F10_ps1.pdf"),
  mitPdf("ing1-python", "Boucles et simulation d’une épargne en Python", "TD", "python-td",
    "6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/8cf75481d7047180c386de3e485bd050_MIT6_0001F16_ps1.pdf"),
  { subjectId: "ing1-python", title: "Diapositives de cours et exemples de code", type: "LIEN", source: "MIT OpenCourseWare",
    language: "anglais", sourceUrl: mit + "6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/pages/lecture-slides-code/" },
  mitPdf("ing1-java", "Classes et objets en Java · Modéliser une bibliothèque", "TD", "java-td",
    "6-092-introduction-to-programming-in-java-january-iap-2010/d1c0bc6ba628cce30e06c096426ba5ad_MIT6_092IAP10_assn04.pdf"),
  mitPdf("ing1-ro", "Formuler des problèmes de programmation linéaire", "TD", "optimisation-td",
    "15-053-optimization-methods-in-management-science-spring-2013/e2d50abd670708163f18826ea0cb40b4_MIT15_053S13_rec01.pdf"),
  { subjectId: "reseaux", title: "Comprendre le routage", type: "VIDEO", source: "MIT Learn", language: "anglais",
    sourceUrl: "https://learn.mit.edu/video/10695/lecture-19-network-routing-without-failures?playlist=10676" },
  { subjectId: "reseaux", title: "Architecture des réseaux et protocoles IP", type: "LIEN", source: "Inria · Hilisit Rx", language: "français",
    sourceUrl: "https://hilisit.gitlabpages.inria.fr/rx/description.html" },
  { subjectId: "maths", title: "Algèbre linéaire · Cours en vidéo", type: "VIDEO", source: "MIT OpenCourseWare", language: "anglais",
    sourceUrl: mit + "18-06-linear-algebra-spring-2010/video_galleries/video-lectures/" },
  { subjectId: "maths", title: "Méthode d’élimination matricielle", type: "LIEN", source: "MIT OpenCourseWare", language: "anglais",
    sourceUrl: mit + "18-06sc-linear-algebra-fall-2011/pages/ax-b-and-the-four-subspaces/elimination-with-matrices/" },
  { subjectId: "algo", title: "Introduction aux algorithmes · Cours en vidéo", type: "VIDEO", source: "MIT OpenCourseWare", language: "anglais",
    sourceUrl: mit + "6-006-introduction-to-algorithms-fall-2011/video_galleries/lecture-videos/" },
  { subjectId: "algo", title: "Notes de cours · Algorithmique", type: "LIEN", source: "MIT OpenCourseWare", language: "anglais",
    sourceUrl: mit + "6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/" },
  { subjectId: "systemes", title: "Mémoire virtuelle · Explications et exemples", type: "VIDEO", source: "Computation Structures · MIT", language: "anglais",
    sourceUrl: "https://computationstructures.org/videos/virtual_memory/lecture.html" },
  { subjectId: "systemes", title: "Systèmes d’exploitation · Notes et lectures", type: "LIEN", source: "MIT OpenCourseWare", language: "anglais",
    sourceUrl: mit + "6-828-operating-system-engineering-fall-2012/pages/lecture-notes-and-readings/" },
  { subjectId: "bdd", title: "Interroger des données avec SQL", type: "VIDEO", source: "Harvard · CS50", language: "anglais",
    sourceUrl: "https://cs50.harvard.edu/sql/weeks/0/" },
  { subjectId: "bdd", title: "Parcours d’introduction aux bases de données SQL", type: "LIEN", source: "Harvard University", language: "anglais",
    sourceUrl: "https://pll.harvard.edu/course/cs50s-introduction-databases-sql" },
  { subjectId: "ing1-python", title: "Conditions et boucles en Python", type: "VIDEO", source: "MIT OpenCourseWare", language: "anglais",
    sourceUrl: mit + "6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/resources/lecture-2-branching-and-iteration/" },
  { subjectId: "ing1-java", title: "Encapsulation et variables privées en Java", type: "VIDEO", source: "Stanford Engineering Everywhere", language: "anglais",
    sourceUrl: "https://see.stanford.edu/Course/CS106A/182" },
  { subjectId: "ing1-java", title: "Classes et objets · Exercices interactifs", type: "LIEN", source: "Université d’Helsinki", language: "anglais",
    sourceUrl: "https://java-programming.mooc.fi/part-4/" },
  { subjectId: "ing1-ro", title: "Introduction à la programmation linéaire", type: "VIDEO", source: "MIT OpenCourseWare", language: "anglais",
    sourceUrl: mit + "18-065-matrix-methods-in-data-analysis-signal-processing-and-machine-learning-spring-2018/resources/lecture-24-linear-programming-and-two-person-games/" },
  { subjectId: "ing1-ro", title: "Méthodes d’optimisation · Notes de cours", type: "LIEN", source: "MIT OpenCourseWare", language: "anglais",
    sourceUrl: mit + "15-093j-optimization-methods-fall-2009/pages/lecture-notes/" },
];

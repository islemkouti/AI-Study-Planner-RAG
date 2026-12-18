import PDFDocument from "pdfkit";
import { COURSES } from "./courses";
import { firstYearChapterExercises } from "./firstYearChapterExercises";
import { firstYearPractice } from "./firstYearPractice";
import { chapterQuestions } from "./quizzes/catalogue";
import { REVISION_PDF_LABELS, type RevisionPdfType } from "./revisionPdfLinks";

type Section = { title: string; text: string };
type RevisionDocument = {
  title: string;
  subject: string;
  type: RevisionPdfType;
  chapter?: string;
  sections: Section[];
  correction?: Section[];
};

export function revisionDocument(subject: { id: string; name: string }, type: RevisionPdfType, chapter?: string): RevisionDocument | null {
  if (!chapter) {
    const resource = firstYearPractice.find(item => item.subjectId === subject.id && item.type === type);
    if (!resource?.content) return null;
    const { prompt, correction, promptLabel, correctionLabel } = resource.content;
    return { title: resource.title, subject: subject.name, type,
      sections: [{ title: promptLabel, text: prompt }],
      correction: [{ title: correctionLabel, text: correction }],
    };
  }

  const course = COURSES.find(item => item.subjectId === subject.id && item.chapter === chapter);
  if (!course) return null;
  const document = { title: course.title, subject: subject.name, chapter, type };
  if (type === "COURS") return { ...document, sections: course.sections };

  const applied = firstYearChapterExercises[chapter];
  if (!applied) return null;

  if (type === "TP") return { ...document, sections: [
    { title: "Objectif", text: `Mettre en pratique les notions de « ${chapter} » et vérifier le résultat obtenu.` },
    { title: "Travail pratique", text: applied.task },
    { title: "Livrable et vérification", text: applied.check },
  ], correction: [{ title: "Résultat attendu", text: applied.answer }] };

  if (type === "AUTRE") return { ...document, sections: [
    course.sections[0],
    { title: "Point de contrôle", text: applied.check },
    { title: "Exemple de résultat", text: applied.answer },
  ] };

  const questions = chapterQuestions(subject.id, chapter);
  const examination = type === "EXAMEN";
  return { ...document, sections: [
    { title: examination ? "Consignes · 30 minutes" : "Préparation", text: examination
      ? "Traitez le sujet avant d’ouvrir le corrigé. Justifiez chaque réponse. Barème indicatif : notions 8 points, étude de cas 12 points."
      : "Répondez aux questions, puis détaillez votre démarche pour l’étude de cas." },
    ...questions.map(({ question, options }, index) => ({
      title: `Question ${index + 1} · Notions`,
      text: [question, ...options.map((option, offset) => `${String.fromCharCode(65 + offset)}. ${option}`)].join("\n"),
    })),
    { title: "Étude de cas", text: applied.task },
    ...(!examination ? [{ title: "Vérifier votre démarche", text: applied.check }] : []),
  ], correction: [
    ...questions.map(({ correct, options, explanation }, index) => ({
      title: `Question ${index + 1}`, text: `${String.fromCharCode(65 + correct)}. ${options[correct]}\n${explanation}`,
    })),
    { title: "Étude de cas · Solution", text: applied.answer },
    ...(examination ? [{ title: "Critères de correction", text: applied.check }] : []),
  ] };
}

function printable(text: string) {
  return text.replaceAll("−", "–").replaceAll("′", "’").replaceAll("←", "<-").replaceAll("→", "->")
    .replaceAll("≥", ">=").replaceAll("≤", "<=").replaceAll("≠", "!=")
    .replaceAll("ᵢⱼ", " (i, j)").replace(/[^ -~ -ÿ€Œœ–—‘’“”•…\n]/g, "?");
}

export async function renderRevisionPdf(revision: RevisionDocument) {
  const label = REVISION_PDF_LABELS[revision.type];
  const title = revision.title.startsWith(label) ? revision.title : `${label} · ${revision.title}`;
  const doc = new PDFDocument({ size: "A4", margin: 52, bufferPages: true, info: { Title: printable(title), Author: "AI Study Planner" } });
  const buffers: Buffer[] = [];
  const complete = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", chunk => buffers.push(chunk)).on("end", () => resolve(Buffer.concat(buffers))).on("error", reject);
  });
  const accent = "#4338CA";
  const ink = "#0F172A";
  const muted = "#475569";
  const width = doc.page.width - 104;
  const heading = (label: string) => {
    doc.font("Helvetica-Bold").fontSize(10).fillColor(accent).text("AI STUDY PLANNER  /  ESPACE DE RÉVISION");
    doc.moveDown(0.6).font("Helvetica").fontSize(10).fillColor(muted).text(printable(revision.subject));
    doc.moveDown(0.75).font("Helvetica-Bold").fontSize(22).fillColor(ink).text(printable(label));
    doc.moveDown(0.5).moveTo(52, doc.y).lineTo(52 + width, doc.y).strokeColor("#C7D2FE").stroke();
    doc.moveDown(1.1);
  };
  const printSections = (sections: Section[]) => {
    for (const { title, text } of sections) {
      if (doc.y > doc.page.height - 135) doc.addPage();
      doc.font("Helvetica-Bold").fontSize(12).fillColor(accent).text(printable(title));
      doc.moveDown(0.35).font("Helvetica").fontSize(11).fillColor(ink)
        .text(printable(text.replace(/ (?=\d+\. [A-ZÀ-Ÿ])/g, "\n\n")), { lineGap: 4 });
      doc.moveDown(1);
    }
  };

  heading(title);
  printSections(revision.sections);
  if (revision.correction?.length) {
    doc.addPage();
    heading("Corrigé et éléments de vérification");
    printSections(revision.correction);
  }
  const pages = doc.bufferedPageRange();
  for (let index = pages.start; index < pages.start + pages.count; index++) {
    doc.switchToPage(index);
    const y = doc.page.height - 33;
    const pageNumber = `${index + 1} / ${pages.count}`;
    doc.font("Helvetica").fontSize(9).fillColor(muted);
    doc.text(pageNumber, 52 + width - doc.widthOfString(pageNumber), y, { lineBreak: false });
  }
  doc.end();
  return complete;
}

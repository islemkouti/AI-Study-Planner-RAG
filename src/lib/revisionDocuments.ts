import type { RevisionResource } from "./engineeringRevisionResources";
import type { RevisionPdfType } from "./revisionPdfLinks";

export const courseDocumentKey = (id: string) => `course:${id}`;
export const generatedDocumentKey = (subject: string, type: RevisionPdfType, chapter?: string) =>
  JSON.stringify(["pdf", subject, type, chapter ?? ""]);
export const institutionalDocumentKey = (sourceUrl: string) => `source:${sourceUrl}`;

export function revisionResourceKey(resource: RevisionResource) {
  return resource.sourceUrl ? institutionalDocumentKey(resource.sourceUrl)
    : generatedDocumentKey(resource.subjectId, resource.type as RevisionPdfType);
}

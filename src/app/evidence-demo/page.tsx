import { notFound } from "next/navigation";
import { InspectorDemo } from "../(student)/studyverify/EvidenceInspector";

export default function DemoPage() {
  if (process.env.NEXT_PUBLIC_EVIDENCE_INSPECTOR !== "1") notFound();
  return <main className="mx-auto max-w-3xl p-8">
    <h1 className="mb-5 text-2xl font-bold">StudyVerify · Evidence Inspector</h1>
    <InspectorDemo />
  </main>;
}

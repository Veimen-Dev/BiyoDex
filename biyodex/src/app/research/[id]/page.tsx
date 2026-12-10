import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Panel } from "@/components/ui/panel";
import { sourceFiles } from "@/features/herbdex/plants";
export const metadata: Metadata = { title: "Research source" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const source = sourceFiles.find((item) => item.id === id);
  if (!source) notFound();
  return <div className="module-page">
    <div className="eyebrow"><Link href="/research">RESEARCH ARCHIVE</Link><span className="eyebrow-line"/><span>SOURCE RECORD</span></div>
    <div className="module-heading"><div><h1>Source record</h1><p>{source.title}</p></div><span className="status-badge status-neutral"><i/>NOT INDEPENDENTLY VERIFIED</span></div>
    <Panel className="source-detail"><span className="field-label">FILE CONTENTS AS REVIEWED</span><p>{source.description}</p><span className="field-label">REVIEW LIMITATION</span><p>The local file is not bundled with this website. The archive records which supplied file informed the index, but does not claim that each cited reference or health statement in it has been validated.</p></Panel>
    <section className="source-notice"><div className="eyebrow">PUBLICATION REQUIREMENT</div><p>Before making a claim public, record its exact supporting source, page or section, supporting passage, evidence category, and reviewer decision.</p></section>
    <Link className="back-link" href="/research">← Back to Research Archive</Link>
  </div>;
}

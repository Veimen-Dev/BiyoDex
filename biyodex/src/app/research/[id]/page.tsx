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
    <div className="module-heading"><div><h1>Source record</h1><p>{source.title}</p></div><span className="status-badge status-neutral"><i/>SOURCE FILE NOT BUNDLED</span></div>
    <Panel className="source-detail"><span className="field-label">ARCHIVE DESCRIPTION</span><p>{source.description}</p><span className="field-label">SOURCE AVAILABILITY</span><p>The original file is not included in the deployed website. This record identifies the supplied source document; it does not validate each fact or citation in that document.</p></Panel>
    <section className="source-notice"><div className="eyebrow">PUBLICATION REQUIREMENT</div><p>Before making a claim public, record its exact supporting source, page or section, supporting passage, evidence category, and reviewer decision.</p></section>
    <Link className="back-link" href="/research">← Back to Research Archive</Link>
  </div>;
}

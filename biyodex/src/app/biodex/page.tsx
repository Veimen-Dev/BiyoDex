import type { Metadata } from "next";
import { DynamicSearch } from "@/features/biodex/dynamic-search";

export const metadata: Metadata = { title: "BioDex" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  return <div className="module-page">
    <div className="eyebrow"><span>MODULE 01</span><span className="eyebrow-line"/><span>BIODIVERSITY DIRECTORY</span></div>
    <div className="module-heading"><div><h1>BioDex</h1><p>Search the growing Philippine biodiversity index across plants and animals.</p></div><span className="status-badge status-neutral"><i/>SPECIES INDEX</span></div>
    <div role="search"><DynamicSearch initialQuery={q}/></div>
    <section className="source-notice"><div className="eyebrow">DATA SCOPE</div><p>BioDex is a growing index, not a complete catalogue of Philippine life. Each record displays whether citations are linked and whether a review decision exists. Medicinal profiles and source-specific preparation information are grouped separately in HerbDex.</p></section>
  </div>;
}

import type { Metadata } from "next";
import { sourceNames } from "@/features/herbdex/plants";
import { DynamicSearch } from "@/features/biodex/dynamic-search";

export const metadata: Metadata = { title: "BioDex" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  return <div className="module-page">
    <div className="eyebrow"><span>MODULE 01</span><span className="eyebrow-line"/><span>BIODIVERSITY DIRECTORY</span></div>
    <div className="module-heading"><div><h1>BioDex</h1><p>Search the growing Philippine biodiversity index across plants, animals, and other life.</p></div><span className="status-badge status-neutral"><i/>SPECIES INDEX</span></div>
    <div role="search"><DynamicSearch initialQuery={q}/></div>
    <section className="source-notice"><div className="eyebrow">DATA SCOPE</div><p>BioDex holds general biodiversity records. Every new record is marked pending review and includes source links; candidate distribution notes should be checked before treating them as confirmed. Medicinal plant dossiers are curated separately in HerbDex.</p><small>{sourceNames.join(" · ")}</small></section>
  </div>;
}

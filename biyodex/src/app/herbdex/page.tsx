import type { Metadata } from "next";
import { sourceNames } from "@/features/herbdex/plants";
import { HerbDexDirectory } from "@/features/herbdex/herbdex-directory";
import { getHerbDexRecords } from "@/lib/biodiversity";
export const metadata: Metadata = { title: "HerbDex" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const plants = await getHerbDexRecords();
  const citedCount = plants.filter((plant) => plant.sourceStatus.includes("CITATION") || plant.databaseSources.some((source) => Boolean(source.url))).length;
  return <div className="module-page herb-page">
    <div className="eyebrow"><span>MODULE 02</span><span className="eyebrow-line"/><span>MEDICINAL PLANT INDEX</span></div>
    <div className="module-heading"><div><h1>HerbDex</h1><p>{plants.length} medicinal plant profiles in the DOH-endorsed collection.</p></div><span className="status-badge status-neutral"><i/>{citedCount} WITH CITATION LINKS</span></div>
    <section className="source-notice" aria-label="Source review note"><div className="eyebrow">SOURCE AND EVIDENCE NOTE</div><p>Source links and review decisions are shown separately for each record. “Verified” applies only where a reviewer status is recorded; a citation link alone does not mean a medical claim is approved for self-treatment. This directory is for research, not treatment advice.</p><small>{sourceNames.join(" · ")}</small></section>
    <HerbDexDirectory plants={plants}/>
  </div>;
}


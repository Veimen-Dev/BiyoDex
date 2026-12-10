import type { Metadata } from "next";
import { RegionalMap } from "@/features/geoscan/regional-map";
import { farmLeads } from "@/features/geoscan/farm-leads";
import { getRegionalPlantRecords } from "@/lib/biodiversity";
import { regionCandidates } from "@/features/geoscan/region-candidates";

export const metadata: Metadata = { title: "GeoScan" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const records = await getRegionalPlantRecords();
  const plants = new Set(records.map((record) => record.speciesSlug));
  const recordCount = records.reduce((sum, record) => sum + record.recordCount, 0);
  const leadIds = new Set(farmLeads.map((lead) => lead.id));
  const regionalLeads = [...farmLeads, ...regionCandidates.filter((lead) => !leadIds.has(lead.id))].filter((lead) => lead.regionPsgc !== null);
  const leadPlants = new Set(regionalLeads.map((lead) => lead.speciesSlug));

  return <div className="module-page geoscan-page">
    <div className="eyebrow"><span>MODULE 03</span><span className="eyebrow-line"/><span>REGIONAL SPECIES EXPLORER</span></div>
    <div className="module-heading"><div><h1>GeoScan</h1><p>Select a region to filter plants with database records and candidate cultivation leads.</p></div><span className="status-badge status-neutral"><i/>18 REGIONS · {plants.size} RECORDED · {leadPlants.size} LEAD SPECIES</span></div>
    {!process.env.DATABASE_URL && <section className="source-notice"><div className="eyebrow">DATABASE NOT CONFIGURED</div><p>Set DATABASE_URL to load the regional plant records.</p></section>}
    <RegionalMap records={records} leads={regionalLeads}/>
    <section className="source-notice"><div className="eyebrow">CURRENT DATA COVERAGE</div><p>{recordCount} database distribution records cover {plants.size} plant profiles. {regionalLeads.length} region-level cultivation leads mention {leadPlants.size} plant profiles; every lead remains marked “needs verification.” No locality details are shown on this map. An empty region means no linked record or lead, not confirmed species absence.</p></section>
  </div>;
}

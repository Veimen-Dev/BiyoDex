import Link from "next/link";
import { navigation } from "@/components/shell/navigation";
import { Panel, StatusBadge } from "@/components/ui/panel";
import { sourceNames } from "@/features/herbdex/plants";
import { getPlantRecords } from "@/lib/biodiversity";
import { SpecimenReel } from "@/features/homepage/specimen-reel";

const modules = [
  { ...navigation[1], body: "Browse biodiversity records, taxonomy, distribution, and their linked sources." },
  { ...navigation[2], body: "Review the initial medicinal plant collection with evidence types and research gaps in view." },
  { ...navigation[3], body: "Inspect occurrence records with their source, record type, and geographic precision." },
  { ...navigation[4], body: "Explore data-derived ecological summaries with transparent scope and limitations." },
  { ...navigation[5], body: "Trace research claims to their references, publication details, and review state." },
  { ...navigation[6], body: "Maintain species, sources, claims, and review history in a controlled workspace." },
];

export const dynamic = "force-dynamic";

export default async function CommandCenter() {
  const plants = await getPlantRecords();
  const connected = Boolean(process.env.DATABASE_URL);
  return (
    <div className="command-page">
      <div className="hero-grid">
        <div>
          <div className="eyebrow"><span>BIODIVERSITY KNOWLEDGE SYSTEM</span><span className="eyebrow-line" /><span>PH / 0001</span></div>
          <h1>Explore the living<br /><span className="hero-title-accent">Philippines.</span></h1>
          <p className="hero-copy">A research platform for Philippine biodiversity. Follow species records, <em>inspect their evidence</em>, and explore the sources behind each finding.</p>
          <div className="hero-aside"><span>PLATFORM STATUS</span><strong>{connected ? "NEON DATABASE" : "LOCAL SOURCE PREVIEW"}</strong><small>{connected ? "Live species and evidence records" : "Persistent database not configured"}</small></div>
        </div>
        <SpecimenReel />
      </div>

      <form className="search-panel" action="/biodex" role="search"><span className="search-icon" aria-hidden="true" /><label className="sr-only" htmlFor="command-search">Search the biodiversity index</label><input id="command-search" type="search" name="q" placeholder="Search species, scientific names, or synonyms…" /><button className="search-shortcut" type="submit">SEARCH ↗</button></form>

      <div className="section-heading"><div><h2>Research workspaces</h2><p>Choose a module to explore the platform</p></div><span className="section-index">01 — 06</span></div>
      <div className="module-grid">
        {modules.map((item) => <Link className="module-card" href={item.href} key={item.href}><div className="card-top"><span className="card-code">MODULE / {item.code}</span><span className="card-arrow" aria-hidden="true">↗</span></div><h3>{item.label}</h3><p>{item.body}</p></Link>)}
      </div>

      <div className="command-lower">
        <Panel className="readiness-panel"><div className="readiness-icon" aria-hidden="true">{String(plants.length).padStart(2, "0")}</div><div className="readiness-copy"><span>{connected ? "CONNECTED SPECIES INDEX" : "LOCAL SOURCE INDEX"}</span><strong>{plants.length} species records available</strong><p>{connected ? "Species and medicinal profiles load from Neon; linked claims retain their evidence and record-review state." : "Using the supplied local plant profiles until DATABASE_URL is configured."}</p></div><StatusBadge>{connected ? "DATABASE CONNECTED" : "LOCAL SOURCE SET"}</StatusBadge></Panel>
        <Panel className="evidence-note"><div className="eyebrow">EVIDENCE PRINCIPLE</div><p>Traditional knowledge, laboratory findings, clinical evidence, and regulatory information are distinct record types.</p></Panel>
      </div>
      <p className="source-footnote">Current source set: {sourceNames.join(" · ")}. Source labels have not been treated as independent verification.</p>
    </div>
  );
}

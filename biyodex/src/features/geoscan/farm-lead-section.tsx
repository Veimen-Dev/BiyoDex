import { farmLeads } from "@/features/geoscan/farm-leads";
import { regions } from "@/features/geoscan/regions";

function safeWebUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function FarmLeadSection({ speciesSlug }: { speciesSlug: string }) {
  const leads = farmLeads.filter((lead) => lead.speciesSlug === speciesSlug);
  return <section className="reference-section">
    <div className="section-heading"><div><h2>GeoScan cultivation leads</h2><p>Candidate region-level farm and cultivation mentions from the supplied dossier.</p></div><span className="section-index">{leads.length} LEADS</span></div>
    <div className="farm-lead-list">{leads.map((lead) => {
      const region = regions.find((item) => item.psgcCode === lead.regionPsgc);
      const href = safeWebUrl(lead.sourceUrl);
      return <article className="farm-lead-card" key={lead.id}>
        <div className="farm-lead-card-top"><span className="field-label">{lead.kind.toUpperCase()}</span><span className="status-badge status-neutral"><i/>{href ? "CANDIDATE · CITATION LINKED" : "CANDIDATE · NO CITATION LINK"}</span></div>
        <strong>{region?.name ?? "Region not identified"}{lead.sourceDate ? ` · ${lead.sourceDate}` : ""}</strong>
        <p>{lead.summary}</p>
        {href ? <a href={href} target="_blank" rel="noreferrer">{lead.sourceTitle} ↗</a> : <small>{lead.sourceTitle}</small>}
      </article>;
    })}</div>
  </section>;
}

import type { PlantRecord } from "@/lib/biodiversity";
import { medicinalGuidance } from "@/features/herbdex/medicinal-guidance";

function safeWebUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch { return null; }
}

function citationState(status: string, url: string | null | undefined) {
  if (status === "VERIFIED") return "VERIFIED";
  if (safeWebUrl(url)) return status === "UNVERIFIED" ? "CITATION LINKED · CLAIM UNVERIFIED" : "CITATION LINKED · REVIEW STATUS PENDING";
  return "NO CITATION LINK";
}

export function MedicinalRecord({ plant }: { plant: PlantRecord }) {
  const guidance = medicinalGuidance[plant.slug];
  const claims = plant.medicinalClaims;
  if (!plant.dohEndorsed && !guidance && !claims.length) return null;

  return <section className="reference-section medicinal-record" aria-labelledby="medicinal-record-heading">
    <div className="section-heading"><div><h2 id="medicinal-record-heading">Medicinal record</h2><p>Uses, plant parts, preparation notes, safety records, and citations are collected here.</p></div><span className="status-badge status-neutral"><i/>{plant.dohEndorsed ? "DOH-ENDORSED PROFILE" : "MEDICINAL RECORD"}</span></div>
    <div className="profile-grid medicinal-summary-grid">
      <article className="panel profile-field"><span className="field-label">DATABASE SUMMARY</span><p>{plant.medicinalSummary ?? "No database summary is recorded."}</p></article>
      <article className="panel profile-field"><span className="field-label">PARTS USED</span><p>{plant.partsUsed ?? "No plant parts are recorded in the database."}</p></article>
    </div>
    {guidance && <article className="medicinal-guidance-card">
      <div className="medicinal-guidance-heading"><div><span className="field-label">SOURCE-CHECKED PUBLIC GUIDANCE</span><h3>{guidance.source}</h3></div><span className="habitat-status">SOURCE VERIFIED</span></div>
      <p>{guidance.use}</p>
      <strong>Preparation described by the source</strong>
      <ul>{guidance.preparation.map((step) => <li key={step}>{step}</li>)}</ul>
      <div className="medicinal-dose-note"><strong>Dose and use limits</strong><p>{guidance.doseNote}</p></div>
      {guidance.safety && <div className="medicinal-safety-note"><strong>Safety note</strong><p>{guidance.safety}</p></div>}
      <a href={guidance.sourceUrl} target="_blank" rel="noreferrer">Open PITAHC source ↗</a>
    </article>}
    {claims.length > 0 && <div className="medicinal-claims-list"><div className="section-heading"><div><h3>Database claims and safety notes</h3><p>Each claim keeps its own evidence level, review state, and source links.</p></div><span className="section-index">{claims.length} RECORDS</span></div>
      <div className="reference-list">{claims.map((claim, index) => <article className="reference-item medicinal-claim" key={`${claim.kind}-${index}`}><span><strong>{claim.kind.replaceAll("_", " ")} · {claim.evidence.replaceAll("_", " ")}</strong><small>{claim.text}</small><small>{citationState(claim.verification, claim.sources.find((source) => safeWebUrl(source.url))?.url ?? null)}</small>{claim.sources.map((source, sourceIndex) => {
        const href = safeWebUrl(source.url);
        const label = [source.title, source.organization, source.year].filter(Boolean).join(" · ");
        return href ? <a key={`${label}-${sourceIndex}`} href={href} target="_blank" rel="noreferrer"><small>{label} ↗</small></a> : <small key={`${label}-${sourceIndex}`}>{label || "Citation details not supplied"} · NO CITATION LINK</small>;
      })}</span></article>)}</div>
    </div>}
    <p className="source-footnote">Educational source summary only. Traditional plant preparations can vary in strength, may interact with medicines, and are not interchangeable with standardized products. Confirm diagnosis and use with a licensed health professional.</p>
  </section>;
}

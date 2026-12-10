import type { DatabaseSource, MedicinalClaim } from "@/lib/biodiversity";

function safeWebUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function DatabaseEvidence({ sources, claims }: { sources: DatabaseSource[]; claims: MedicinalClaim[] }) {
  return <>
    <section className="reference-section">
      <div className="section-heading"><div><h2>Medicinal research claims</h2><p>Repository claims are shown with their evidence and verification labels. They are research records, not treatment advice.</p></div><span className="section-index">{claims.length} CLAIMS</span></div>
      {claims.length ? <div className="reference-list">{claims.map((claim, index) => <article className="reference-item" key={`${claim.kind}-${index}`}><span><strong>{claim.kind.replaceAll("_", " ")} · {claim.evidence.replaceAll("_", " ")}</strong><small>{claim.text}</small><small>Record status: {claim.verification.toLowerCase()}</small>{claim.sources.map((source, sourceIndex) => {
        const href = safeWebUrl(source.url);
        const label = [source.title, source.organization, source.year].filter(Boolean).join(" · ");
        return href ? <a key={`${label}-${sourceIndex}`} href={href} target="_blank" rel="noreferrer"><small>{label} ↗</small></a> : <small key={`${label}-${sourceIndex}`}>{label}</small>;
      })}</span></article>)}</div> : <section className="empty-panel"><p>No medicinal claims are linked to this species yet.</p></section>}
    </section>
    <section className="reference-section">
      <div className="section-heading"><div><h2>Sources linked in the database</h2><p>Source records attached to this species.</p></div><span className="section-index">{sources.length} SOURCES</span></div>
      {sources.length ? <div className="reference-list">{sources.map((source, index) => {
        const href = safeWebUrl(source.url);
        const details = [source.organization, source.year, source.sourceType.replaceAll("_", " "), source.verification.toLowerCase()].filter(Boolean).join(" · ");
        return <article className="reference-item" key={`${source.title}-${index}`}><span><strong>{source.title}</strong><small>{details}</small></span>{href ? <a href={href} target="_blank" rel="noreferrer" aria-label={`Open ${source.title}`}>↗</a> : <span aria-label="No web link recorded">—</span>}</article>;
      })}</div> : <section className="empty-panel"><p>No source records are linked to this species yet.</p></section>}
    </section>
  </>;
}

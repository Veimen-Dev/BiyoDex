import type { DatabaseSource } from "@/lib/biodiversity";

function safeWebUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function DatabaseEvidence({ sources }: { sources: DatabaseSource[] }) {
  return <>
    <section className="reference-section">
      <div className="section-heading"><div><h2>Species citations</h2><p>Sources linked to the species and its descriptive records.</p></div><span className="section-index">{sources.length} SOURCES</span></div>
      {sources.length ? <div className="reference-list">{sources.map((source, index) => {
        const href = safeWebUrl(source.url);
        const state = source.verification === "VERIFIED" ? "VERIFIED" : href ? "CITATION LINKED · REVIEW STATUS PENDING" : "NO CITATION LINK";
        const details = [source.organization, source.year, source.sourceType.replaceAll("_", " "), state].filter(Boolean).join(" · ");
        return <article className="reference-item" key={`${source.title}-${index}`}><span><strong>{source.title}</strong><small>{details}</small></span>{href ? <a href={href} target="_blank" rel="noreferrer" aria-label={`Open ${source.title}`}>↗</a> : <span aria-label="No web link recorded">—</span>}</article>;
      })}</div> : <section className="empty-panel"><p>No source records are linked to this species yet.</p></section>}
    </section>
  </>;
}

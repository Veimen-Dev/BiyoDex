import type { PlantRecord } from "@/lib/biodiversity";

export function HabitatGeology({ plant }: { plant: PlantRecord }) {
  const fields = [
    { label: "HABITAT NARRATIVE", value: plant.sourceHabitat || "No habitat narrative is recorded.", status: "SOURCE REVIEW NEEDED" },
    { label: "ELEVATION RANGE", value: "No structured, species-level Philippine elevation range is recorded.", status: "NOT RECORDED" },
    { label: "GEOLOGICAL SUBSTRATE", value: "No verified bedrock, soil parent material, or substrate record is linked.", status: "NOT RECORDED" },
    { label: "ECOREGION / CLIMATE", value: "No source-linked ecoregion or climate classification is attached.", status: "NOT RECORDED" },
  ];
  return <section className="reference-section habitat-geology-section">
    <div className="section-heading"><div><h2>Habitat and geological context</h2><p>Ecological notes stay separate from confirmed range records. Missing environmental values are left blank rather than inferred from a cultivation lead.</p></div><span className="section-index">EVIDENCE COVERAGE</span></div>
    <div className="habitat-geology-grid">{fields.map((field) => <article className="habitat-geology-field" key={field.label}><div><span className="field-label">{field.label}</span><span className="habitat-status">{field.status}</span></div><p>{field.value}</p></article>)}</div>
    <p className="source-footnote">Habitat note source: {plant.databaseSources.length ? "linked database sources and imported profile narrative" : "supplied dossier narrative"}. Verify the original study or herbarium record before using this as a species-range statement.</p>
    {plant.references.length > 0 && <div className="habitat-source-leads"><span className="field-label">PROFILE SOURCE LEADS · NOT INDEPENDENTLY CHECKED</span><div>{plant.references.slice(0, 3).map((reference) => <a key={reference.url} href={reference.url} target="_blank" rel="noreferrer">{reference.title} ↗</a>)}</div></div>}
  </section>;
}

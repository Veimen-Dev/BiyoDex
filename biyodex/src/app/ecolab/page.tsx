import type { Metadata } from "next";
import { Panel } from "@/components/ui/panel";
import { getEcoSpecies, getGeoOccurrences } from "@/lib/biodiversity";

export const metadata: Metadata = { title: "EcoLab" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const [species, occurrences] = await Promise.all([getEcoSpecies(), getGeoOccurrences()]);
  const ecologyNotes = species.filter((record) => record.ecologyNote?.trim()).length;
  const coordinateRecords = occurrences.filter((record) => record.latitude !== null && record.longitude !== null).length;
  const conservationAssessments = species.filter((record) => record.conservationName !== null).length;

  return <div className="module-page">
    <div className="eyebrow"><span>MODULE 04</span><span className="eyebrow-line"/><span>ECOLOGICAL ANALYSIS</span></div>
    <div className="module-heading"><div><h1>EcoLab</h1><p>Ecological fields and evidence coverage from the connected species and occurrence records.</p></div><span className="status-badge status-neutral"><i/>{process.env.DATABASE_URL ? "LIVE DATABASE SUMMARY" : "DATABASE NOT CONFIGURED"}</span></div>
    <div className="eco-grid">
      <Panel className="eco-card"><span className="field-label">INDEXED TAXA</span><strong>{species.length || "—"}</strong><p>This is a growing biodiversity index; missing records do not establish species absence.</p></Panel>
      <Panel className="eco-card"><span className="field-label">ECOLOGY NOTES</span><strong>{ecologyNotes} / {species.length || "—"}</strong><p>Species with an ecology note recorded in the database.</p></Panel>
      <Panel className="eco-card"><span className="field-label">OCCURRENCE RECORDS</span><strong>{occurrences.length || "—"}</strong><p>{coordinateRecords} records have latitude and longitude; unmapped records stay unplotted.</p></Panel>
      <Panel className="eco-card"><span className="field-label">CONSERVATION STATUS</span><strong>{conservationAssessments} / {species.length || "—"}</strong><p>Species with a status value. The database does not currently expose assessment authority or date fields.</p></Panel>
    </div>
    <section className="source-notice"><div className="eyebrow">GEOLOGICAL DATA GAP</div><p>The current database schema has no geological substrate field or linked geology records. No soil, bedrock, elevation, or geologic formation values are inferred from locality names.</p></section>
    <div className="section-heading"><div><h2>Species ecology and coverage</h2><p>Blank ecology fields and zero occurrence counts are shown as gaps, not interpreted as absence from nature.</p></div><span className="section-index">{species.length} SPECIES</span></div>
    {species.length ? <div className="geo-record-list">{species.map((record) => <Panel className="geo-record" key={record.slug}>
      <div className="geo-record-heading"><div><span className="field-label">{record.family.toUpperCase()} · {record.originStatus.toLowerCase()}</span><h3>{record.name} <i className="herb-scientific">{record.scientificName}</i></h3></div><span className="status-badge status-neutral"><i/>{record.taxonomyStatus}</span></div>
      <p><strong>Ecology:</strong> {record.ecologyNote ?? "No ecology note recorded"}</p>
      <div className="geo-record-foot"><span>{record.distributionCount} linked occurrence records</span><span>{record.conservationName ? `${record.conservationCode} · ${record.conservationName}` : "No conservation status recorded"}</span><span>RECORD / {record.verification}</span></div>
    </Panel>)}</div> : <section className="empty-panel"><div className="eyebrow">NO DATABASE RECORDS</div><p>Set DATABASE_URL to load the species ecology index.</p></section>}
    <section className="source-notice"><div className="eyebrow">INTERPRETATION LIMIT</div><p>Occurrence counts describe records stored in this database, not species richness estimates, population size, or complete distribution. Conservation values lack assessment authority and date metadata in the current schema.</p></section>
  </div>;
}

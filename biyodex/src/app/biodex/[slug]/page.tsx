import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sourceNames } from "@/features/herbdex/plants";
import { DatabaseEvidence } from "@/features/herbdex/database-evidence";
import { getPlantRecord } from "@/lib/biodiversity";
import { FarmLeadSection } from "@/features/geoscan/farm-lead-section";
import { PlantCoverImage } from "@/features/herbdex/plant-cover-image";
import { PlantImageGallery } from "@/features/herbdex/plant-image-gallery";
import { HabitatGeology } from "@/features/herbdex/habitat-geology";

export const metadata: Metadata = { title: "Species dossier" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plant = await getPlantRecord(slug);
  if (!plant) notFound();

  return <div className="module-page herb-page">
    <div className="eyebrow"><Link href="/biodex">BIODEX</Link><span className="eyebrow-line"/><span>SPECIES DOSSIER / {plant.slug.toUpperCase()}</span></div>
    <div className="plant-detail-hero"><PlantCoverImage slug={plant.slug} name={plant.name} scientificName={plant.scientificName} variant="detail" profileImage={plant.profileImage}/><div className="module-heading"><div><h1>{plant.name}</h1><p className="herb-scientific">{plant.taxonomicConflict ? plant.scientificName : <i>{plant.scientificName}</i>}</p></div><span className="status-badge status-neutral"><i/>{plant.verification} · TAXONOMY {plant.taxonomyStatus}</span></div></div>
    <PlantImageGallery slug={plant.slug} name={plant.name} scientificName={plant.scientificName} taxonomicConflict={plant.taxonomicConflict} databaseImages={plant.databaseImages}/>
    <section className="profile-grid">
      <article className="panel profile-field"><span className="field-label">KINGDOM / GROUP</span><strong>{plant.kingdom} · {plant.category}</strong></article>
      <article className="panel profile-field"><span className="field-label">FAMILY</span><strong>{plant.family}</strong></article>
      <article className="panel profile-field"><span className="field-label">RESEARCH STATUS IN DATABASE</span><strong>{plant.sourceStatus}</strong></article>
      {plant.kingdom === "PLANTAE" && plant.dohEndorsed && <article className="panel profile-field"><span className="field-label">MEDICINAL PROFILE</span><p>{plant.medicinalSummary ?? "No medicinal summary is recorded."}</p></article>}
      {plant.kingdom === "PLANTAE" && plant.dohEndorsed && <article className="panel profile-field"><span className="field-label">PARTS USED</span><p>{plant.partsUsed ?? "Not recorded"}</p></article>}
      <article className="panel profile-field"><span className="field-label">PHILIPPINE STATUS</span><p>{plant.philippineStatus}</p></article>
      <article className="panel profile-field"><span className="field-label">TAXONOMIC AND AUDIT NOTE</span><p>{plant.taxonomicNote ?? "No plant-specific discrepancy was called out in the index. Source claims still need citation-level review."}</p></article>
      <article className="panel profile-field"><span className="field-label">BOTANICAL DESCRIPTION · DATABASE / DOSSIER</span><p>{plant.botanicalSummary}</p></article>
    </section>
    <HabitatGeology plant={plant}/>
    <section className="reference-section"><div className="section-heading"><div><h2>Recorded Philippine localities</h2><p>Database records retain their reported precision and verification context. Records without coordinates are not mapped.</p></div><span className="section-index">{plant.distributionRecords.length} RECORDS SHOWN</span></div>
      {plant.distributionRecords.length ? <div className="reference-list">{plant.distributionRecords.map((record, index) => <article className="reference-item" key={`${record.region}-${record.province}-${record.locality}-${index}`}><span><strong>{[record.locality, record.province, record.region].filter(Boolean).join(", ")}</strong><small>{record.recordType.replaceAll("_", " ")} · {record.rangeStatus.toLowerCase()} · {record.precision.toLowerCase()} precision · {record.verification.toLowerCase()}</small>{record.note && <small>{record.note}</small>}</span><small>{record.latitude != null && record.longitude != null ? `${record.latitude}, ${record.longitude}` : "No coordinates recorded"}</small></article>)}</div> : <section className="empty-panel"><p>No locality records are linked to this species yet.</p></section>}
    </section>
    {plant.kingdom === "PLANTAE" && <FarmLeadSection speciesSlug={plant.slug}/>}
    <DatabaseEvidence sources={plant.databaseSources} claims={plant.medicinalClaims} />
    <section className="source-notice"><div className="eyebrow">DATABASE RECORD AND SOURCE REVIEW</div><p>Species and medicinal profile fields above are read from the connected BiyoDex database. The supplied dossier notes below are supplementary; their claims and citations still need individual verification.</p><small>{sourceNames.join(" · ")}</small></section>
    <section className="reference-section"><div className="section-heading"><div><h2>References listed in the dossier</h2><p>These source links were supplied by the dossier and have not yet been opened and checked by BiyoDex.</p></div></div><div className="reference-list">{plant.references.map((reference) => <a key={reference.url} className="reference-item" href={reference.url} target="_blank" rel="noreferrer"><span><strong>{reference.title}</strong><small>{reference.sourceType}</small></span><span aria-hidden="true">↗</span></a>)}</div></section>
    <Link className="back-link" href="/biodex">← Back to BioDex</Link>
  </div>;
}

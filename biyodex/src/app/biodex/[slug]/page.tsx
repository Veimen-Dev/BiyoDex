import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DatabaseEvidence } from "@/features/herbdex/database-evidence";
import { getPlantRecord } from "@/lib/biodiversity";
import { FarmLeadSection } from "@/features/geoscan/farm-lead-section";
import { PlantCoverImage } from "@/features/herbdex/plant-cover-image";
import { PlantImageGallery } from "@/features/herbdex/plant-image-gallery";
import { HabitatGeology } from "@/features/herbdex/habitat-geology";
import { MedicinalRecord } from "@/features/herbdex/medicinal-record";

export const metadata: Metadata = { title: "Species dossier" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plant = await getPlantRecord(slug);
  if (!plant) notFound();

  return <div className="module-page herb-page">
    <div className="eyebrow"><Link href="/biodex">BIODEX</Link><span className="eyebrow-line"/><span>SPECIES DOSSIER / {plant.slug.toUpperCase()}</span></div>
    <div className="plant-detail-hero"><PlantCoverImage slug={plant.slug} name={plant.name} scientificName={plant.scientificName} variant="detail" profileImageUrl={plant.profileImageUrl}/><div className="module-heading"><div><h1>{plant.name}</h1><p className="herb-scientific">{plant.taxonomicConflict ? plant.scientificName : <i>{plant.scientificName}</i>}</p></div><span className="status-badge status-neutral"><i/>{plant.sourceStatus}</span></div></div>
    <section className="panel species-description"><div className="eyebrow">ABOUT THIS SPECIES</div><p>{plant.botanicalSummary || "No species description is recorded."}</p></section>
    <MedicinalRecord plant={plant}/>
    <PlantImageGallery slug={plant.slug} name={plant.name} scientificName={plant.scientificName} taxonomicConflict={plant.taxonomicConflict} databaseImages={plant.databaseImages}/>
    <section className="profile-grid">
      <article className="panel profile-field"><span className="field-label">FAMILY</span><strong>{plant.family}</strong></article>
      <article className="panel profile-field"><span className="field-label">TAXONOMY STATUS</span><strong>{plant.taxonomicConflict ? "TAXONOMIC CONFLICT" : plant.taxonomyStatus === "SETTLED" ? "TAXONOMY SETTLED" : "TAXONOMY REVIEW NOT RECORDED"}</strong></article>
      <article className="panel profile-field"><span className="field-label">PHILIPPINE STATUS</span><p>{plant.philippineStatus}</p></article>
      <article className="panel profile-field"><span className="field-label">TAXONOMIC AND AUDIT NOTE</span><p>{plant.taxonomicNote ?? "No plant-specific discrepancy was called out in the index. Source claims still need citation-level review."}</p></article>
    </section>
    <HabitatGeology plant={plant}/>
    <section className="reference-section"><div className="section-heading"><div><h2>Recorded Philippine localities</h2><p>Database records retain their reported precision and verification context. Records without coordinates are not mapped.</p></div><span className="section-index">{plant.distributionRecords.length} RECORDS SHOWN</span></div>
      {plant.distributionRecords.length ? <div className="reference-list">{plant.distributionRecords.map((record, index) => <article className="reference-item" key={`${record.region}-${record.province}-${record.locality}-${index}`}><span><strong>{[record.locality, record.province, record.region].filter(Boolean).join(", ")}</strong><small>{record.recordType.replaceAll("_", " ")} · {record.rangeStatus.toLowerCase()} · {record.precision.toLowerCase()} precision · {record.verification.toLowerCase()}</small>{record.note && <small>{record.note}</small>}</span><small>{record.latitude != null && record.longitude != null ? `${record.latitude}, ${record.longitude}` : "No coordinates recorded"}</small></article>)}</div> : <section className="empty-panel"><p>No locality records are linked to this species yet.</p></section>}
    </section>
    <FarmLeadSection speciesSlug={plant.slug}/>
    <DatabaseEvidence sources={plant.databaseSources} />
    {plant.references.length > 0 && <section className="reference-section"><div className="section-heading"><div><h2>Additional profile references</h2><p>These links are attached to the supplied species profile as supporting references.</p></div></div><div className="reference-list">{plant.references.map((reference) => <a key={reference.url} className="reference-item" href={reference.url} target="_blank" rel="noreferrer"><span><strong>{reference.title}</strong><small>CITATION LINK AVAILABLE · SOURCE SCOPE VARIES</small></span><span aria-hidden="true">↗</span></a>)}</div></section>}
    <Link className="back-link" href="/biodex">← Back to BioDex</Link>
  </div>;
}

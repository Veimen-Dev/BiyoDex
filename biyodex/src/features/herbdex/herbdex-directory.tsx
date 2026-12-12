"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlantCoverImage } from "@/features/herbdex/plant-cover-image";
import type { PlantRecord } from "@/lib/biodiversity";

export function HerbDexDirectory({ plants }: { plants: PlantRecord[] }) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("all");
  const [review, setReview] = useState("all");
  const [citations, setCitations] = useState("all");
  const families = useMemo(() => [...new Set(plants.map((plant) => plant.family).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [plants]);
  const filteredPlants = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return plants.filter((plant) => {
      const searchable = [plant.name, plant.scientificName, plant.family, ...(plant.keywords ?? []), plant.medicinalSummary ?? "", plant.partsUsed ?? "", ...plant.medicinalClaims.map((claim) => claim.text)].join(" ").toLocaleLowerCase();
      const hasCitation = [...plant.databaseSources.map((source) => source.url), ...plant.references.map((source) => source.url)].some((url) => Boolean(url && /^https?:\/\//i.test(url)));
      const matchesReview = review === "all" || plant.verification.toLowerCase() === review;
      const matchesCitations = citations === "all" || (citations === "linked" ? hasCitation : !hasCitation);
      return (!term || searchable.includes(term)) && (family === "all" || plant.family === family) && matchesReview && matchesCitations;
    });
  }, [plants, query, family, review, citations]);

  function clearFilters() {
    setQuery("");
    setFamily("all");
    setReview("all");
    setCitations("all");
  }

  return <>
    <section className="herb-directory-tools" aria-label="Search and filter medicinal plants">
      <label className="directory-search"><span>Search HerbDex</span><div className="directory-search-row"><span className="search-icon" aria-hidden="true"/><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, scientific name, family, or medicinal record…" aria-label="Search HerbDex plants"/><span className="field-label" aria-live="polite">{filteredPlants.length} / {plants.length}</span></div></label>
      <div className="herb-filter-grid">
        <label className="herb-filter-field"><span>Plant family</span><select value={family} onChange={(event) => setFamily(event.target.value)}><option value="all">All families</option>{families.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
        <label className="herb-filter-field"><span>Review status</span><select value={review} onChange={(event) => setReview(event.target.value)}><option value="all">All statuses</option><option value="verified">Verified</option><option value="pending">Pending review</option><option value="unverified">Unverified</option></select></label>
        <label className="herb-filter-field"><span>Citations</span><select value={citations} onChange={(event) => setCitations(event.target.value)}><option value="all">Any citation status</option><option value="linked">Has citation links</option><option value="none">No citation links</option></select></label>
        <button className="herb-filter-reset" type="button" onClick={clearFilters} disabled={!query && family === "all" && review === "all" && citations === "all"}>CLEAR FILTERS</button>
      </div>
    </section>
    {filteredPlants.length ? <div className="herb-grid" aria-live="polite">{filteredPlants.map((plant, index) => <Link className="herb-card" href={`/herbdex/${plant.slug}`} key={plant.slug}>
      <div className="herb-card-top"><span className="card-code">PROFILE / {String(index + 1).padStart(2,"0")}</span><span className="card-arrow" aria-hidden="true">↗</span></div><PlantCoverImage slug={plant.slug} name={plant.name} scientificName={plant.scientificName} profileImageUrl={plant.profileImageUrl}/>
      <h2>{plant.name}</h2><p className="herb-scientific">{plant.taxonomicConflict ? plant.scientificName : <i>{plant.scientificName}</i>}</p><div className="herb-card-foot"><span>{plant.family}</span><span>{plant.sourceStatus}</span></div>
    </Link>)}</div> : <section className="empty-panel" aria-live="polite"><div className="eyebrow">NO MATCHING HERBDEX PROFILE</div><h2>Try another search or filter</h2><p>Search by common name, scientific name, family, or a term in the medicinal record.</p><button className="herb-filter-reset" type="button" onClick={clearFilters}>CLEAR SEARCH AND FILTERS</button></section>}
  </>;
}


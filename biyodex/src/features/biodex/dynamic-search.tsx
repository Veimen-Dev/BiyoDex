"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import { PlantCoverImage } from "@/features/herbdex/plant-cover-image";
import type { PlantRecord } from "@/lib/biodiversity";

export function DynamicSearch({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<PlantRecord[]>([]);
  const [pending, setPending] = useState(true);
  const deferredQuery = useDeferredValue(query.trim());
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setPending(true);
      try {
        const response = await fetch(`/api/plants/search?q=${encodeURIComponent(deferredQuery)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search unavailable");
        const data = await response.json() as { plants: PlantRecord[] };
        setResults(data.plants);
        const url = new URL(window.location.href);
        if (deferredQuery) url.searchParams.set("q", deferredQuery); else url.searchParams.delete("q");
        window.history.replaceState(null, "", `${url.pathname}${url.search}`);
      } catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) setResults([]); }
      finally { if (!controller.signal.aborted) setPending(false); }
    }, 160);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [deferredQuery]);
  return <>
    <label className="directory-search"><span>Find a species</span><div className="directory-search-row"><span className="search-icon" aria-hidden="true"/><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Common name, scientific name, family, synonym…" aria-label="Search species records"/><span className="field-label" aria-live="polite">{pending ? "SEARCHING…" : `${results.length} RESULTS`}</span></div></label>
    {results.length ? <div className="herb-grid" aria-live="polite">{results.map((plant,index) => <Link className="herb-card" href={`/biodex/${plant.slug}`} key={plant.slug}><div className="herb-card-top"><span className="card-code">RECORD / {String(index+1).padStart(2,"0")}</span><span className="card-arrow" aria-hidden="true">↗</span></div><PlantCoverImage slug={plant.slug} name={plant.name} scientificName={plant.scientificName} profileImage={plant.profileImage}/><h2>{plant.name}</h2><p className="herb-scientific"><i>{plant.scientificName}</i></p><div className="herb-card-foot"><span>{plant.category} · {plant.kingdom}</span><span>{plant.sourceStatus}</span></div></Link>)}</div> : <section className="empty-panel" aria-live="polite"><div className="eyebrow">{pending ? "SEARCHING THE INDEX" : "NO MATCHING PROFILE"}</div><h2>{pending ? "Scanning species records" : "Try another name or synonym"}</h2><p>Search updates as you type across common names, scientific names, families, and synonyms.</p></section>}
  </>;
}

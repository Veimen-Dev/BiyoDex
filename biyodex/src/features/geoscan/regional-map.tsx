"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { RegionalPlantRecord } from "@/lib/biodiversity";
import type { FarmLead } from "@/features/geoscan/farm-leads";
import { herbProfiles } from "@/features/herbdex/plants";
import { normalizeRegionName, regions } from "@/features/geoscan/regions";

type Point = [number, number];
type Polygon = Point[][];
type Feature = {
  properties: { adm1_psgc: number; adm1_en: string };
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: number[][][] | number[][][][] };
};

function polygonList(feature: Feature): Polygon[] {
  return feature.geometry.type === "Polygon"
    ? [feature.geometry.coordinates as Polygon]
    : feature.geometry.coordinates as Polygon[];
}

function createPathData(features: Feature[]) {
  const entries = features.flatMap((feature) => {
    const region = regions.find((item) => item.mapCode === feature.properties.adm1_psgc);
    if (!region) return [];
    const rings = polygonList(feature).flatMap((polygon) => polygon.slice(0, 1));
    const points = rings.flat();
    if (!points.length) return [];
    return [{ region, rings, points }];
  });
  if (!entries.length) return [];

  const minLon = Math.min(...entries.flatMap((item) => item.points.map(([lon]) => lon)));
  const maxLon = Math.max(...entries.flatMap((item) => item.points.map(([lon]) => lon)));
  const minLat = Math.min(...entries.flatMap((item) => item.points.map(([, lat]) => lat)));
  const maxLat = Math.max(...entries.flatMap((item) => item.points.map(([, lat]) => lat)));
  const longitudeScale = Math.cos(((minLat + maxLat) / 2) * Math.PI / 180);
  const mapWidth = (maxLon - minLon) * longitudeScale;
  const mapHeight = maxLat - minLat;
  const canvasWidth = 720;
  const canvasHeight = 860;
  const padding = 24;
  const scale = Math.min((canvasWidth - padding * 2) / mapWidth, (canvasHeight - padding * 2) / mapHeight);
  const left = (canvasWidth - mapWidth * scale) / 2;
  const top = (canvasHeight - mapHeight * scale) / 2;
  const project = ([lon, lat]: Point): Point => [
    left + (lon - minLon) * longitudeScale * scale,
    top + (maxLat - lat) * scale,
  ];

  return entries.map(({ region, rings }) => ({
    region,
    d: rings.map((ring) => ring.map((point, index) => {
      const [x, y] = project(point);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ") + " Z").join(" "),
  }));
}

function matchesRegion(record: RegionalPlantRecord, regionName: string) {
  return normalizeRegionName(record.regionName) === normalizeRegionName(regionName);
}

export function RegionalMap({ records, leads }: { records: RegionalPlantRecord[]; leads: FarmLead[] }) {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [selectedCode, setSelectedCode] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/philippines-regions.geojson")
      .then((response) => {
        if (!response.ok) throw new Error("Region boundary file could not be loaded");
        return response.json();
      })
      .then((data: { features: Feature[] }) => {
        if (active) setFeatures(data.features);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => { active = false; };
  }, []);

  const paths = useMemo(() => createPathData(features), [features]);
  const selectedRegion = regions.find((region) => region.mapCode === selectedCode) ?? null;
  const selectedRecords = selectedRegion
    ? records.filter((record) => selectedRegion.databaseNames.some((name) => matchesRegion(record, name)))
    : [];
  const selectedLeads = selectedRegion ? leads.filter((lead) => lead.regionPsgc === selectedRegion.psgcCode) : [];
  const plantRows = selectedRecords.reduce((grouped, record) => {
    const existing = grouped.get(record.speciesSlug);
    if (existing) {
      existing.recordCount += record.recordCount;
      existing.recordTypes.add(record.recordType.replaceAll("_", " ").toLowerCase());
      existing.rangeStatuses.add(record.rangeStatus.replaceAll("_", " ").toLowerCase());
      existing.verifications.add(record.verification.replaceAll("_", " ").toLowerCase());
      if (record.sourceTitle || record.sourceUrl) existing.sources.set(`${record.sourceTitle}|${record.sourceUrl}|${record.recordYear}`, { title: record.sourceTitle ?? "Source link", url: record.sourceUrl, year: record.recordYear });
    } else {
      grouped.set(record.speciesSlug, {
        name: record.speciesName,
        scientificName: record.scientificName,
        recordCount: record.recordCount,
        recordTypes: new Set([record.recordType.replaceAll("_", " ").toLowerCase()]),
        rangeStatuses: new Set([record.rangeStatus.replaceAll("_", " ").toLowerCase()]),
        verifications: new Set([record.verification.replaceAll("_", " ").toLowerCase()]),
        sources: new Map(record.sourceTitle || record.sourceUrl ? [[`${record.sourceTitle}|${record.sourceUrl}|${record.recordYear}`, { title: record.sourceTitle ?? "Source link", url: record.sourceUrl, year: record.recordYear }]] : []),
      });
    }
    return grouped;
  }, new Map<string, { name: string; scientificName: string; recordCount: number; recordTypes: Set<string>; rangeStatuses: Set<string>; verifications: Set<string>; sources: Map<string, { title: string; url: string | null; year: number | null }> }>());
  const activeRegionCounts = new Map(regions.map((region) => [region.mapCode, records.filter((record) => region.databaseNames.some((name) => matchesRegion(record, name))).reduce((count, record) => count + record.recordCount, 0)]));
  const verifiedRegionCounts = new Map(regions.map((region) => [region.mapCode, records.filter((record) => record.verification.toUpperCase() === "VERIFIED" && region.databaseNames.some((name) => matchesRegion(record, name))).reduce((count, record) => count + record.recordCount, 0)]));
  const pendingRegionCounts = new Map(regions.map((region) => [region.mapCode, records.filter((record) => record.verification.toUpperCase() !== "VERIFIED" && region.databaseNames.some((name) => matchesRegion(record, name))).reduce((count, record) => count + record.recordCount, 0)]));
  const leadRegionCounts = new Map(regions.map((region) => [region.mapCode, leads.filter((lead) => lead.regionPsgc === region.psgcCode).length]));
  const activeFeature = paths.find((path) => path.region.mapCode === selectedCode);

  function selectRegion(code: number) {
    setSelectedCode((current) => current === code ? null : code);
  }

  return <div className="regional-map-layout">
    <div className="regional-map-frame" aria-busy={!features.length && !loadError}>
      <div className="regional-map-topline"><span>PSGC REGIONAL LAYER · 18 REGIONS</span><span>{records.reduce((sum, row) => sum + row.recordCount, 0)} DB RECORDS · {leads.length} LEADS</span></div>
      {loadError ? <div className="map-load-error">The regional boundary layer could not be loaded. Region filters remain available below.</div> : paths.length ? <svg className="regional-map-svg" viewBox="0 0 720 860" role="group" aria-label="Interactive map of the Philippines divided by administrative region">
        <defs><filter id="region-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        {paths.map(({ region, d }, index) => {
          const isSelected = selectedCode === region.mapCode;
          const hasRecords = (activeRegionCounts.get(region.mapCode) ?? 0) > 0;
          const hasVerified = (verifiedRegionCounts.get(region.mapCode) ?? 0) > 0;
          const hasPending = (pendingRegionCounts.get(region.mapCode) ?? 0) > 0;
          const hasLeads = (leadRegionCounts.get(region.mapCode) ?? 0) > 0;
          return <g key={region.mapCode} className={`regional-shape${hasRecords ? " has-records" : ""}${hasVerified ? " has-verified" : ""}${hasPending ? " has-pending" : ""}${hasLeads ? " has-leads" : ""}${isSelected ? " selected" : ""}`}>
            <path d={d} pathLength={1} style={{ animationDelay: `${Math.min(index, 17) * 34}ms` }} vectorEffect="non-scaling-stroke" role="button" tabIndex={0} aria-label={`${region.name}, ${verifiedRegionCounts.get(region.mapCode) ?? 0} verified database records, ${pendingRegionCounts.get(region.mapCode) ?? 0} database records not marked verified, ${leadRegionCounts.get(region.mapCode) ?? 0} candidate leads`} aria-pressed={isSelected} onClick={() => selectRegion(region.mapCode)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectRegion(region.mapCode); } }}><title>{region.name}</title></path>
          </g>;
        })}
      </svg> : <div className="regional-map-loading"><span className="map-scanline"/>Loading regional boundary layer…</div>}
      {activeFeature && <div className="regional-map-hover-label">{activeFeature.region.shortName} · {activeRegionCounts.get(activeFeature.region.mapCode) ?? 0} records · {leadRegionCounts.get(activeFeature.region.mapCode) ?? 0} leads</div>}
      <div className="regional-map-attribution">Boundaries: <a href="https://github.com/faeldon/philippines-json-maps" target="_blank" rel="noreferrer">NAMRIA/PSA · PSGC 3Q 2026</a> · <a href="https://creativecommons.org/licenses/by/3.0/igo/" target="_blank" rel="noreferrer">CC BY-IGO</a></div>
    </div>
    <aside className="regional-map-panel">
      <div className="regional-map-panel-heading"><span className="field-label">REGIONAL FILTER</span><strong>{selectedRegion?.name ?? "Select a region"}</strong><small>{selectedRegion ? `${verifiedRegionCounts.get(selectedRegion.mapCode) ?? 0} verified database records · ${pendingRegionCounts.get(selectedRegion.mapCode) ?? 0} not marked verified · ${selectedLeads.length} candidate leads` : "Choose a region on the map or list"}</small></div>
      {selectedRegion ? <div className="regional-plant-results" aria-live="polite">
        {plantRows.size > 0 && <><span className="field-label">DATABASE RECORDS</span>{[...plantRows.entries()].map(([slug, plant]) => <article className="regional-plant-card" key={slug}><Link className="regional-plant-profile-link" href={`/biodex/${slug}`}><span className="regional-plant-count">{plant.recordCount.toString().padStart(2, "0")} RECORDS</span><strong>{plant.name}</strong><i>{plant.scientificName}</i></Link><small>Range: {[...plant.rangeStatuses].join(" · ")} · Review: {[...plant.verifications].join(" · ")}</small><small>Type: {[...plant.recordTypes].join(" · ")}</small>{[...plant.sources.values()].map((source) => source.url ? <a className="regional-source-link" href={source.url} target="_blank" rel="noreferrer" key={`${source.title}-${source.url}`}>{source.title}{source.year ? ` · ${source.year}` : ""} ↗</a> : source.title ? <small key={`${source.title}-${source.year}`}>{source.title}{source.year ? ` · ${source.year}` : ""} · no source link</small> : null)}</article>)}</>}
        {selectedLeads.length > 0 && <><span className="field-label regional-leads-heading">CANDIDATE CULTIVATION LEADS</span>{selectedLeads.map((lead) => {
          const plant = herbProfiles.find((item) => item.slug === lead.speciesSlug);
          return <Link className="regional-plant-card regional-lead-card" href={`/biodex/${lead.speciesSlug}`} key={lead.id}><span className="regional-plant-count">{lead.sourceUrl ? "CANDIDATE · CITATION LINKED" : "CANDIDATE · NO SOURCE LINK"} · {lead.kind.toUpperCase()}</span><strong>{plant?.name ?? lead.speciesSlug}</strong><small>{lead.summary}</small><small>{lead.sourceTitle}</small></Link>;
        })}</>}
        {plantRows.size === 0 && selectedLeads.length === 0 && <div className="regional-no-records"><strong>No plant records in this region yet.</strong><p>This means the current database and supplied leads have no linked regional record. It does not establish that plants are absent from the region.</p></div>}
      </div> : <div className="regional-instructions">Regions with database records glow green; candidate leads have a gold outline. Select one to filter records and leads.</div>}
      {selectedCode !== null && <button className="regional-clear" type="button" onClick={() => setSelectedCode(null)}>CLEAR REGION FILTER</button>}
      <div className="regional-region-list" aria-label="Filter by region">
        {regions.map((region) => {
          const count = activeRegionCounts.get(region.mapCode) ?? 0;
          const leadCount = leadRegionCounts.get(region.mapCode) ?? 0;
          return <button type="button" className={`regional-list-button${selectedCode === region.mapCode ? " is-selected" : ""}${count ? " has-records" : ""}${leadCount ? " has-leads" : ""}`} key={region.mapCode} onClick={() => selectRegion(region.mapCode)} aria-pressed={selectedCode === region.mapCode}><span><small>{region.islandGroup.toUpperCase()}</small><strong>{region.name}</strong></span><b>{count.toString().padStart(2, "0")}<i>{leadCount ? ` + ${leadCount}L` : ""}</i></b></button>;
        })}
      </div>
      <div className="regional-map-legend"><span><i className="legend-verified"/>VERIFIED RECORD</span><span><i className="legend-pending"/>NOT MARKED VERIFIED</span><span><i className="legend-lead"/>CANDIDATE LEAD</span></div>
      <p className="regional-map-note">Database records and candidate leads are separate evidence types. Leads from the supplied document are not verified farm locations and do not establish species absence elsewhere.</p>
    </aside>
  </div>;
}

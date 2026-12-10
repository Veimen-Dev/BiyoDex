"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import type { PlantRecord } from "@/lib/biodiversity";
import { normalizeRegionName, regions } from "@/features/geoscan/regions";

const requiredColumns = ["speciesSlug", "region", "recordType", "rangeStatus", "sourceUrl", "year", "latitude", "longitude"];
type CsvResult = { row: number; cells: Record<string, string>; errors: string[] };

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') { cell += '"'; index++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = "";
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function validateCsv(text: string, plants: PlantRecord[]): CsvResult[] {
  const rows = parseCsv(text);
  const [headerRow, ...dataRows] = rows;
  if (!headerRow) return [{ row: 0, cells: {}, errors: ["The file is empty."] }];
  const headers = headerRow.map((header) => header.trim());
  const missing = requiredColumns.filter((column) => !headers.includes(column));
  if (missing.length) return [{ row: 1, cells: {}, errors: [`Missing columns: ${missing.join(", ")}`] }];
  const seen = new Set<string>();
  const plantSlugs = new Set(plants.map((plant) => plant.slug));
  return dataRows.map((values, index) => {
    const cells = Object.fromEntries(headers.map((header, column) => [header, values[column] ?? ""]));
    const errors: string[] = [];
    if (!plantSlugs.has(cells.speciesSlug)) errors.push("Unknown speciesSlug.");
    if (!regions.some((region) => [region.name, ...region.databaseNames].some((name) => normalizeRegionName(name) === normalizeRegionName(cells.region)))) errors.push("Region does not match the Philippine regional list.");
    if (!cells.recordType) errors.push("recordType is required.");
    if (!cells.rangeStatus) errors.push("rangeStatus is required.");
    try { const url = new URL(cells.sourceUrl); if (!/^https?:$/.test(url.protocol)) errors.push("sourceUrl must use HTTP or HTTPS."); } catch { errors.push("sourceUrl must be a valid HTTP or HTTPS URL."); }
    if (cells.year && (!/^\d{4}$/.test(cells.year) || Number(cells.year) < 1500 || Number(cells.year) > new Date().getFullYear() + 1)) errors.push("year must be a plausible four-digit year.");
    const hasLat = Boolean(cells.latitude);
    const hasLon = Boolean(cells.longitude);
    if (hasLat !== hasLon) errors.push("latitude and longitude must be supplied together.");
    if (hasLat && hasLon) {
      const latitude = Number(cells.latitude);
      const longitude = Number(cells.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < 4 || latitude > 22 || longitude < 115 || longitude > 128) errors.push("Coordinates must be numeric and fall within the Philippines review envelope.");
    }
    const duplicateKey = [cells.speciesSlug, normalizeRegionName(cells.region), cells.recordType, cells.year, cells.sourceUrl].join("|");
    if (seen.has(duplicateKey)) errors.push("Duplicate species/region/type/year/source row.");
    seen.add(duplicateKey);
    return { row: index + 2, cells, errors };
  });
}

function downloadTemplate() {
  const content = `${requiredColumns.join(",")}\nakapulko,Central Luzon,CULTIVATED,REPORTED,https://example.org/source,2024,,,\n`;
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "biyodex-occurrence-import-template.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AdminWorkspace({ plants }: { plants: PlantRecord[] }) {
  const [filter, setFilter] = useState("NEEDS REVIEW");
  const [rows, setRows] = useState<CsvResult[] | null>(null);
  const reviewedTaxonomy = new Set(["VERIFIED", "ACCEPTED", "RESOLVED"]);
  const pending = plants.filter((plant) => plant.verification.toUpperCase() !== "VERIFIED" || !reviewedTaxonomy.has(plant.taxonomyStatus.toUpperCase()));
  const queue = filter === "ALL PROFILES" ? plants : pending;
  const verifiedProfiles = plants.length - pending.length;

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setRows(validateCsv(await file.text(), plants));
    event.target.value = "";
  }

  const resultCounts = useMemo(() => rows ? { accepted: rows.filter((row) => row.errors.length === 0).length, rejected: rows.filter((row) => row.errors.length > 0).length } : null, [rows]);

  return <div className="admin-workspace">
    <section className="admin-metrics">
      <article className="panel admin-metric"><span className="field-label">PROFILES IN QUEUE</span><strong>{pending.length.toString().padStart(2, "0")}</strong><small>verification or taxonomy review</small></article>
      <article className="panel admin-metric"><span className="field-label">PROFILES REVIEWED</span><strong>{verifiedProfiles.toString().padStart(2, "0")}</strong><small>marked verified in the connected data</small></article>
      <article className="panel admin-metric"><span className="field-label">CLAIMS NEEDING REVIEW</span><strong>{plants.reduce((sum, plant) => sum + plant.medicinalClaims.filter((claim) => claim.verification.toUpperCase() !== "VERIFIED").length, 0).toString().padStart(2, "0")}</strong><small>claim-level evidence status</small></article>
    </section>

    <section className="reference-section">
      <div className="section-heading"><div><h2>Scientific review queue</h2><p>Items are read from current profile, taxonomy, claim, source, and occurrence status.</p></div><span className="section-index">{queue.length} PROFILES</span></div>
      <div className="admin-queue-toolbar"><div className="admin-queue-filters"><button type="button" className={filter === "NEEDS REVIEW" ? "is-active" : ""} onClick={() => setFilter("NEEDS REVIEW")}>NEEDS REVIEW ({pending.length})</button><button type="button" className={filter === "ALL PROFILES" ? "is-active" : ""} onClick={() => setFilter("ALL PROFILES")}>ALL PROFILES ({plants.length})</button></div><span className="field-label">DECISIONS REQUIRE AUTHENTICATED REVIEW</span></div>
      <div className="admin-queue">{queue.map((plant) => {
        const unresolvedClaims = plant.medicinalClaims.filter((claim) => claim.verification.toUpperCase() !== "VERIFIED").length;
        const unresolvedSources = plant.databaseSources.filter((source) => source.verification.toUpperCase() !== "VERIFIED").length;
        const unresolvedOccurrences = plant.distributionRecords.filter((record) => record.verification.toUpperCase() !== "VERIFIED").length;
        return <article className="admin-queue-row" key={plant.slug}>
          <div className="admin-queue-main"><span className="card-code">SPECIES / {plant.slug.toUpperCase()}</span><h3>{plant.name}</h3><i>{plant.scientificName}</i></div>
          <div className="admin-queue-statuses"><span className={`status-badge ${plant.taxonomyStatus.toUpperCase() === "DISPUTED" ? "status-neutral" : ""}`}><i/>TAXONOMY · {plant.taxonomyStatus}</span><span className="status-badge status-neutral"><i/>{plant.verification} · PROFILE</span><small>{unresolvedClaims} claims · {unresolvedSources} sources · {unresolvedOccurrences} occurrence records need review</small></div>
          <Link href={`/biodex/${plant.slug}`} className="admin-queue-open">OPEN DOSSIER ↗</Link>
        </article>;
      })}</div>
      <div className="source-notice"><div className="eyebrow">REVIEW WRITE ACCESS</div><p>The queue reflects database review labels and links to the evidence. This project has no authenticated reviewer session, so it does not let an unauthenticated visitor change verification status or write review history.</p></div>
    </section>

    <section className="reference-section admin-import-section">
      <div className="section-heading"><div><h2>Occurrence CSV preflight</h2><p>Check region names, profile slugs, source links, coordinate pairs, and duplicate rows before database import.</p></div><span className="section-index">PREVIEW ONLY</span></div>
      <div className="admin-import-controls"><label className="admin-upload-button">SELECT CSV FILE<input type="file" accept=".csv,text/csv" onChange={handleFile}/></label><button className="regional-clear" type="button" onClick={downloadTemplate}>DOWNLOAD TEMPLATE</button><span className="field-label">NO DATA IS WRITTEN TO THE DATABASE</span></div>
      {rows && resultCounts && <div className="admin-import-results"><div className="admin-import-summary"><span className="status-badge status-success"><i/>{resultCounts.accepted} ROWS PASS</span><span className="status-badge status-neutral"><i/>{resultCounts.rejected} ROWS NEED FIXES</span></div>
        <div className="admin-import-table-wrap"><table className="admin-import-table"><thead><tr><th>ROW</th><th>SPECIES</th><th>REGION</th><th>VALIDATION</th></tr></thead><tbody>{rows.map((row) => <tr key={row.row}><td>{row.row || "—"}</td><td>{row.cells.speciesSlug || "—"}</td><td>{row.cells.region || "—"}</td><td>{row.errors.length ? row.errors.join(" ") : "Ready for reviewed import"}</td></tr>)}</tbody></table></div>
      </div>}
    </section>
  </div>;
}

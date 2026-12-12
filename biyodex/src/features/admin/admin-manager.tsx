"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";

type RegionOption = { id: number; name: string };
type SourceOption = { id: number; title: string; url: string | null };
type LocationRow = { id?: number; regionId: number; rangeStatus: string; recordType: string; verification: string; note: string | null; sourceId: number | null; sourceTitle: string | null; sourceUrl: string | null; provinceId?: number | null; localityId?: number | null; precision?: string; recordYear?: number | null; latitude?: number | null; longitude?: number | null };
type PlantImage = { id?: number; url: string; caption: string | null; creator: string | null; licenseName: string | null; licenseUrl: string | null; sourceUrl: string | null; displayAllowed?: boolean; verification?: string };
type AdminPlant = { id?: number; slug: string; commonName: string; scientificName: string; family: string; description: string | null; ecologyNote: string | null; originNote: string | null; profileImageUrl: string | null; verification: string; locations: LocationRow[]; images: PlantImage[] };
type Directory = { plants: AdminPlant[]; regions: RegionOption[]; sources: SourceOption[] };
const EMPTY: AdminPlant = { slug: "", commonName: "", scientificName: "", family: "", description: "", ecologyNote: "", originNote: "", profileImageUrl: null, verification: "PENDING", locations: [], images: [] };

export function AdminManager({ email }: { email: string }) {
  const router = useRouter();
  const [data, setData] = useState<Directory | null>(null);
  const [draft, setDraft] = useState<AdminPlant>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState("");
  useEffect(() => { const timer = window.setTimeout(() => { fetch("/api/admin/plants", { cache: "no-store" }).then(async (response) => { if (response.status === 401) { router.replace("/admin/login"); return null; } const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Could not load records."); return result as Directory; }).then((result) => { if (result) setData(result); }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load records.")); }, 0); return () => window.clearTimeout(timer); }, [router]);
  function edit(plant: AdminPlant) { setDraft({ ...plant, locations: plant.locations.map((location) => ({ ...location })), images: plant.images ?? [] }); setNotice(""); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function add() { setDraft({ ...EMPTY, locations: [] }); setNotice(""); setError(""); }
  function addLocation() { setDraft((current) => ({ ...current, locations: [...current.locations, { regionId: data?.regions[0]?.id ?? 0, rangeStatus: "UNKNOWN", recordType: "LITERATURE", verification: "PENDING", note: "Candidate regional distribution; pending source review.", sourceId: null, sourceTitle: null, sourceUrl: null, precision: "REGION", latitude: null, longitude: null }] })); }
  function updateLocation(index: number, patch: Partial<LocationRow>) { setDraft((current) => ({ ...current, locations: current.locations.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row) })); }
  function updateImage(index: number, patch: Partial<PlantImage>) { setDraft((current) => ({ ...current, images: current.images.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row) })); }
  async function uploadImage(file: File | undefined, kind: "profile" | "album", index?: number) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) { setError("Choose a JPG, PNG, WebP, or GIF image."); return; }
    if (file.size > 8 * 1024 * 1024) { setError("Image must be 8 MB or smaller."); return; }
    setUploading(true); setUploadProgress(0); setError(""); setUploadMessage("");
    try {
      const result = await upload(`${kind}/${draft.slug || "new-plant"}/${file.name}`, file, { access: "public", handleUploadUrl: "/api/admin/images/upload", clientPayload: JSON.stringify({ kind }), abortSignal: AbortSignal.timeout(120000), onUploadProgress: ({ percentage }) => setUploadProgress(Math.round(percentage)) });
      if (kind === "profile") setDraft((current) => ({ ...current, profileImageUrl: result.url }));
      else if (typeof index === "number") updateImage(index, { url: result.url, sourceUrl: result.url });
      setUploadMessage(`${file.name} uploaded. Save the plant record to keep the image.`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Image upload failed. Please retry."); }
    finally { setUploading(false); }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/plants", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "save", ...draft, sources: draft.locations.map((location) => ({ id: location.sourceId, title: location.sourceTitle, url: location.sourceUrl })) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Save failed.");
      const responseData = await fetch("/api/admin/plants", { cache: "no-store" }).then((response) => response.json() as Promise<Directory>); setData(responseData); setNotice(`Saved ${draft.commonName}.`); router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Save failed."); }
    finally { setBusy(false); }
  }
  async function remove(plant: AdminPlant) {
    if (!window.confirm(`Delete ${plant.commonName} and its linked records? This cannot be undone.`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/plants", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete", slug: plant.slug }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Delete failed.");
      setDraft(EMPTY); const responseData = await fetch("/api/admin/plants", { cache: "no-store" }).then((response) => response.json() as Promise<Directory>); setData(responseData); setNotice(`Deleted ${plant.commonName}.`); router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Delete failed."); }
    finally { setBusy(false); }
  }
  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); router.replace("/admin/login"); router.refresh(); }

  return <div className="admin-manager">
    <div className="admin-session-bar"><span>SIGNED IN · {email}</span><button type="button" className="admin-secondary-button" onClick={logout}>SIGN OUT</button></div>
    <div className="admin-manager-grid">
      <section className="admin-editor panel"><div className="section-heading"><div><h2>{draft.slug && data?.plants.some((plant) => plant.slug === draft.slug) ? "Edit plant record" : "Add plant record"}</h2><p>Changes are written to Neon and recorded in the research review history.</p></div></div>
        <form onSubmit={save}>
          <div className="admin-fields-grid">
            <label>Record slug<input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} required maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*"/></label>
            <label>Common name<input value={draft.commonName} onChange={(event) => setDraft({ ...draft, commonName: event.target.value })} required maxLength={140}/></label>
            <label>Scientific name<input value={draft.scientificName} onChange={(event) => setDraft({ ...draft, scientificName: event.target.value })} required maxLength={180}/></label>
            <label>Family<input value={draft.family} onChange={(event) => setDraft({ ...draft, family: event.target.value })} required maxLength={120}/></label>
          </div>
          <label>Description<textarea value={draft.description ?? ""} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={3}/></label>
          <label>Habitat and ecology<textarea value={draft.ecologyNote ?? ""} onChange={(event) => setDraft({ ...draft, ecologyNote: event.target.value })} rows={3}/></label>
          <label>Philippine distribution note<textarea value={draft.originNote ?? ""} onChange={(event) => setDraft({ ...draft, originNote: event.target.value })} rows={3}/></label>
          <div className="section-heading admin-location-heading"><div><h3>Profile photograph</h3><p>Main image displayed on the species record.</p></div><label className="admin-secondary-button">{uploading ? "UPLOADING…" : "UPLOAD PROFILE IMAGE"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy || uploading} hidden onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], "profile"); event.currentTarget.value = ""; }}/></label></div>
          {draft.profileImageUrl && <div className="admin-image-preview"><img src={draft.profileImageUrl} alt="Profile image preview"/><button type="button" className="admin-danger-button" onClick={() => setDraft((current) => ({ ...current, profileImageUrl: null }))}>REMOVE PROFILE IMAGE</button></div>}
          <div className="section-heading admin-location-heading"><div><h3>Regional records</h3><p>New entries start as pending and can be marked verified after their source is checked.</p></div><button type="button" className="admin-secondary-button" onClick={addLocation}>ADD REGION +</button></div>
          <div className="admin-location-editor">{draft.locations.map((location, index) => <div className="admin-location-row" key={`${location.regionId}-${index}`}>
            <label>Region<select value={location.regionId} onChange={(event) => updateLocation(index, { regionId: Number(event.target.value) })}><option value="">Choose region…</option>{data?.regions.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}</select></label>
            <label>Record type<select value={location.recordType} onChange={(event) => updateLocation(index, { recordType: event.target.value })}>{["LITERATURE","HERBARIUM_SPECIMEN","TRADITIONAL_KNOWLEDGE","PRODUCTION_STATISTIC","CULTIVAR_RECORD","OBSERVATION"].map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}</select></label>
            <label>Review status<select value={location.verification} onChange={(event) => updateLocation(index, { verification: event.target.value })}>{["PENDING","UNVERIFIED","VERIFIED"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></label>
            <label>Source<select value={location.sourceId ?? ""} onChange={(event) => { const source = data?.sources.find((item) => String(item.id) === event.target.value); updateLocation(index, { sourceId: source?.id ?? null, sourceTitle: source?.title ?? null, sourceUrl: source?.url ?? null }); }}><option value="">No linked DB source</option>{data?.sources.map((source) => <option key={source.id} value={source.id}>{source.title}</option>)}</select></label>
            <label>Evidence note<textarea value={location.note ?? ""} onChange={(event) => updateLocation(index, { note: event.target.value })} rows={2}/></label>
            <button type="button" className="admin-danger-button" onClick={() => setDraft((current) => ({ ...current, locations: current.locations.filter((_, rowIndex) => rowIndex !== index) }))}>REMOVE REGION</button>
          </div>)}</div>
          <div className="section-heading admin-location-heading"><div><h3>Plant images and credits</h3><p>Keep creator, license, and source links with every image.</p></div><button type="button" className="admin-secondary-button" onClick={() => setDraft((current) => ({ ...current, images: [...current.images, { url: "", caption: "", creator: "", licenseName: "", licenseUrl: "", sourceUrl: "" }] }))}>ADD IMAGE +</button></div>
          <div className="admin-location-editor">{draft.images.map((image, index) => <div className="admin-location-row" key={`image-${index}`}><label>Upload album image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy || uploading} onChange={(event) => { void uploadImage(event.currentTarget.files?.[0], "album", index); event.currentTarget.value = ""; }}/></label>{image.url && <div className="admin-image-preview"><img src={image.url} alt={image.caption || "Album image preview"}/></div>}<label>Image URL<input type="url" value={image.url} onChange={(event) => updateImage(index, { url: event.target.value })} required/></label><label>Caption<input value={image.caption ?? ""} onChange={(event) => updateImage(index, { caption: event.target.value })}/></label><label>Creator<input value={image.creator ?? ""} onChange={(event) => updateImage(index, { creator: event.target.value })}/></label><label>License<input value={image.licenseName ?? ""} onChange={(event) => updateImage(index, { licenseName: event.target.value })}/></label><label>License URL<input type="url" value={image.licenseUrl ?? ""} onChange={(event) => updateImage(index, { licenseUrl: event.target.value })}/></label><label>Source page URL<input type="url" value={image.sourceUrl ?? ""} onChange={(event) => updateImage(index, { sourceUrl: event.target.value })} required/></label><button type="button" className="admin-danger-button" onClick={() => setDraft((current) => ({ ...current, images: current.images.filter((_, rowIndex) => rowIndex !== index) }))}>REMOVE IMAGE</button></div>)}</div>
          {uploading && <p role="status" className="form-success">Uploading image… {uploadProgress}%</p>}{uploadMessage && <p role="status" className="form-success">{uploadMessage}</p>}{error && <p role="alert" className="form-error">{error}</p>}{notice && <p role="status" className="form-success">{notice}</p>}
          <div className="admin-form-actions"><button className="admin-action-button" type="submit" disabled={busy}>{busy ? "SAVING…" : "SAVE PLANT RECORD ↗"}</button><button className="admin-secondary-button" type="button" onClick={add}>NEW RECORD</button></div>
        </form>
      </section>
      <section className="admin-record-list"><div className="section-heading"><div><h2>Plant records</h2><p>{data?.plants.length ?? 0} records available to edit</p></div></div>{!data ? <p>Loading admin records…</p> : data.plants.map((plant) => <article className="admin-record-card" key={plant.slug}><div><strong>{plant.commonName}</strong><small>{plant.scientificName} · {plant.locations.length} regions · {plant.verification}</small></div><div><button className="admin-secondary-button" type="button" onClick={() => edit(plant)}>EDIT</button><button className="admin-danger-button" type="button" onClick={() => remove(plant)}>DELETE</button></div></article>)}</section>
    </div>
    <section className="source-notice"><div className="eyebrow">SCIENTIFIC DATA HANDLING</div><p>Candidate distribution is deliberately saved as PENDING with regional precision and no coordinates. A record needs independent review before it is marked verified.</p></section>
  </div>;
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type RegionOption = { id: number; name: string };
type SourceOption = { id: number; title: string; url: string | null };
type LocationRow = { id?: number; regionId: number; rangeStatus: string; recordType: string; verification: string; note: string | null; sourceId: number | null; sourceTitle: string | null; sourceUrl: string | null; provinceId?: number | null; localityId?: number | null; precision?: string; recordYear?: number | null; latitude?: number | null; longitude?: number | null };
type PlantImage = { id?: number; url: string; caption: string | null; creator: string | null; licenseName: string | null; licenseUrl: string | null; sourceUrl: string | null; displayAllowed?: boolean; verification?: string };
type AdminPlant = { id?: number; slug: string; commonName: string; scientificName: string; family: string; description: string | null; ecologyNote: string | null; originNote: string | null; verification: string; profileImage: PlantImage | null; locations: LocationRow[]; images: PlantImage[] };
type Directory = { plants: AdminPlant[]; regions: RegionOption[]; sources: SourceOption[] };
type AdminFieldErrors = Record<string, string>;
const EMPTY: AdminPlant = { slug: "", commonName: "", scientificName: "", family: "", description: "", ecologyNote: "", originNote: "", verification: "PENDING", profileImage: null, locations: [], images: [] };
const isImageSourceUrl = (value: string) => /^https:\/\/[^\s]+$/i.test(value);
const isSavedImageDataUrl = (value: string) => value.length <= 1_450_000 && /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);

async function encodePlantImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a JPG, PNG, or WebP image.");
  if (file.size > 8 * 1024 * 1024) throw new Error("The original image must be 8 MB or smaller.");
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error("This image could not be opened. Try a JPG, PNG, or WebP file."); }
  const scale = Math.min(1, 1200 / bitmap.width, 1200 / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) { bitmap.close(); throw new Error("The browser could not prepare this image."); }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.84));
  if (!blob) throw new Error("The browser could not compress this image.");
  if (blob.size > 400_000) throw new Error("The optimized image is still over 400 KB. Choose a smaller image.");
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("The image could not be read."));
    reader.readAsDataURL(blob);
  });
}

function AdminImagePreview({ src, name }: { src: string; name: string }) {
  const [failedSource, setFailedSource] = useState("");
  return <div className="admin-image-preview">
    {failedSource === src ? <p role="status">This image URL could not be loaded. Check that it is public, or upload the image file below.</p> : <Image src={src} alt={`${name} preview`} width={300} height={225} unoptimized onError={() => setFailedSource(src)} />}
  </div>;
}

export function AdminManager({ email }: { email: string }) {
  const router = useRouter();
  const [data, setData] = useState<Directory | null>(null);
  const [draft, setDraft] = useState<AdminPlant>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [uploadingImage, setUploadingImage] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AdminFieldErrors>({});
  const [slugEdited, setSlugEdited] = useState(false);
  const [filter, setFilter] = useState("");
  useEffect(() => { const timer = window.setTimeout(() => { fetch("/api/admin/plants", { cache: "no-store" }).then(async (response) => { if (response.status === 401) { router.replace("/admin/login"); return null; } const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Could not load records."); return result as Directory; }).then((result) => { if (result) setData(result); }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load records.")); }, 0); return () => window.clearTimeout(timer); }, [router]);
  function edit(plant: AdminPlant) { setDraft({ ...plant, profileImage: plant.profileImage ? { ...plant.profileImage } : null, locations: plant.locations.map((location) => ({ ...location })), images: plant.images ?? [] }); setSlugEdited(true); setFieldErrors({}); setNotice(""); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function add() { setDraft({ ...EMPTY, locations: [] }); setSlugEdited(false); setFieldErrors({}); setNotice(""); setError(""); }
  function updateRequiredField(field: "commonName" | "scientificName" | "family" | "slug", value: string) {
    setDraft((current) => {
      if (field === "commonName") return { ...current, commonName: value, ...(!slugEdited ? { slug: value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") } : {}) };
      return { ...current, [field]: field === "slug" ? value.toLowerCase().trim().replace(/\s+/g, "-") : value };
    });
    if (field === "slug") setSlugEdited(true);
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  }
  function addLocation() { setDraft((current) => ({ ...current, locations: [...current.locations, { regionId: data?.regions[0]?.id ?? 0, rangeStatus: "UNKNOWN", recordType: "LITERATURE", verification: "PENDING", note: "Candidate regional distribution; needs verification.", sourceId: null, sourceTitle: null, sourceUrl: null, precision: "REGION", latitude: null, longitude: null }] })); }
  function updateLocation(index: number, patch: Partial<LocationRow>) { setDraft((current) => ({ ...current, locations: current.locations.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row) })); }
  function updateImage(index: number, patch: Partial<PlantImage>) { setDraft((current) => ({ ...current, images: current.images.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row) })); }
  function updateProfileImage(patch: Partial<PlantImage>) { setDraft((current) => ({ ...current, profileImage: { ...(current.profileImage ?? { url: "", caption: "", creator: "", licenseName: "", licenseUrl: "", sourceUrl: "" }), ...patch } })); }
  async function uploadImage(index: number, file: File | undefined, input: HTMLInputElement) {
    if (!file) return;
    setUploadingImage(`album-${index}`); setError(""); setFieldErrors((current) => ({ ...current, images: "" }));
    try {
      const url = await encodePlantImage(file);
      updateImage(index, { url, caption: draft.images[index]?.caption || file.name.replace(/\.[^.]+$/, "") });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The image could not be uploaded.");
    } finally {
      input.value = ""; setUploadingImage(null);
    }
  }
  async function uploadProfileImage(file: File | undefined, input: HTMLInputElement) {
    if (!file) return;
    setUploadingImage("profile"); setError(""); setFieldErrors((current) => ({ ...current, profileImage: "" }));
    try {
      const url = await encodePlantImage(file);
      updateProfileImage({ url, caption: draft.profileImage?.caption || file.name.replace(/\.[^.]+$/, "") });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The profile image could not be uploaded.");
    } finally {
      input.value = ""; setUploadingImage(null);
    }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice(""); setFieldErrors({});
    const localErrors: AdminFieldErrors = {};
    if (!draft.commonName.trim()) localErrors.commonName = "Enter the plant’s common name.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) localErrors.slug = "Use lowercase letters, numbers, and hyphens. This is filled from the common name by default.";
    if (!draft.scientificName.trim()) localErrors.scientificName = "Enter the scientific name.";
    if (!draft.family.trim()) localErrors.family = "Enter the plant family.";
    if (draft.profileImage?.url.trim() && (!(isImageSourceUrl(draft.profileImage.url.trim()) || isSavedImageDataUrl(draft.profileImage.url.trim())) || !isImageSourceUrl((draft.profileImage.sourceUrl ?? "").trim()))) localErrors.profileImage = "Add a valid profile image URL or upload a file, and include its HTTPS source page URL.";
    draft.locations.forEach((location, index) => { if (!Number.isInteger(Number(location.regionId)) || Number(location.regionId) <= 0) localErrors[`location-${index}`] = `Choose a region for regional record ${index + 1}, or remove that record.`; });
    const imageIndex = draft.images.findIndex((image) => !(isImageSourceUrl(image.url.trim()) || isSavedImageDataUrl(image.url.trim())) || !isImageSourceUrl((image.sourceUrl ?? "").trim()));
    if (imageIndex >= 0) localErrors.images = `Image ${imageIndex + 1} needs a public HTTPS image URL or uploaded image, plus a valid source page URL.`;
    if (Object.values(localErrors).some(Boolean)) { setFieldErrors(localErrors); setError("Please fix the items marked below, then save again."); setBusy(false); document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(); return; }
    try {
      const response = await fetch("/api/admin/plants", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "save", ...draft, sources: draft.locations.map((location) => ({ id: location.sourceId, title: location.sourceTitle, url: location.sourceUrl })) }) });
      const result = await response.json();
      if (!response.ok) { if (result.fieldErrors) setFieldErrors(result.fieldErrors); throw new Error(result.error ?? "Save failed."); }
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
        <form onSubmit={save} noValidate>
          <p className="admin-form-help">Fields marked <b>*</b> are needed to create a plant. Optional details can be added later.</p>
          <div className="admin-fields-grid">
            <label>Common name *<input aria-invalid={!!fieldErrors.commonName} aria-describedby={fieldErrors.commonName ? "error-commonName" : undefined} placeholder="e.g. Philippine teak" value={draft.commonName} onChange={(event) => updateRequiredField("commonName", event.target.value)} maxLength={140}/>{fieldErrors.commonName && <small id="error-commonName" className="admin-field-error">{fieldErrors.commonName}</small>}</label>
            <label>Scientific name *<input aria-invalid={!!fieldErrors.scientificName} aria-describedby={fieldErrors.scientificName ? "error-scientificName" : undefined} placeholder="e.g. Tectona philippinensis" value={draft.scientificName} onChange={(event) => updateRequiredField("scientificName", event.target.value)} maxLength={180}/>{fieldErrors.scientificName && <small id="error-scientificName" className="admin-field-error">{fieldErrors.scientificName}</small>}</label>
            <label>Plant family *<input aria-invalid={!!fieldErrors.family} aria-describedby={fieldErrors.family ? "error-family" : undefined} placeholder="e.g. Lamiaceae" value={draft.family} onChange={(event) => updateRequiredField("family", event.target.value)} maxLength={120}/>{fieldErrors.family && <small id="error-family" className="admin-field-error">{fieldErrors.family}</small>}</label>
            <label>Record ID <small className="admin-form-help">Auto-created from the common name; edit only if needed.</small><input aria-invalid={!!fieldErrors.slug} aria-describedby={fieldErrors.slug ? "error-slug" : undefined} placeholder="philippine-teak" value={draft.slug} onChange={(event) => updateRequiredField("slug", event.target.value)} maxLength={100}/>{fieldErrors.slug && <small id="error-slug" className="admin-field-error">{fieldErrors.slug}</small>}</label>
          </div>
          <label>Description<textarea value={draft.description ?? ""} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={3}/></label>
          <label>Habitat and ecology<textarea value={draft.ecologyNote ?? ""} onChange={(event) => setDraft({ ...draft, ecologyNote: event.target.value })} rows={3}/></label>
          <label>Philippine distribution note<textarea value={draft.originNote ?? ""} onChange={(event) => setDraft({ ...draft, originNote: event.target.value })} rows={3}/></label>
          <div className="section-heading admin-location-heading"><div><h3>Regional records</h3><p>Every candidate entry defaults to needs verification.</p></div><button type="button" className="admin-secondary-button" onClick={addLocation}>ADD REGION +</button></div>
          <div className="admin-location-editor">{draft.locations.map((location, index) => <div className="admin-location-row" key={`${location.regionId}-${index}`}>
            <label>Region<select aria-invalid={!!fieldErrors[`location-${index}`]} value={location.regionId} onChange={(event) => { updateLocation(index, { regionId: Number(event.target.value) }); setFieldErrors((current) => ({ ...current, [`location-${index}`]: "" })); }}><option value="">Choose region…</option>{data?.regions.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}</select>{fieldErrors[`location-${index}`] && <small className="admin-field-error">{fieldErrors[`location-${index}`]}</small>}</label>
            <label>Record type<select value={location.recordType} onChange={(event) => updateLocation(index, { recordType: event.target.value })}>{["LITERATURE","HERBARIUM_SPECIMEN","TRADITIONAL_KNOWLEDGE","PRODUCTION_STATISTIC","CULTIVAR_RECORD","OBSERVATION"].map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}</select></label>
            <label>Review status<select value={location.verification} onChange={(event) => updateLocation(index, { verification: event.target.value })}>{["PENDING","UNVERIFIED","VERIFIED"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></label>
            <label>Source<select value={location.sourceId ?? ""} onChange={(event) => { const source = data?.sources.find((item) => String(item.id) === event.target.value); updateLocation(index, { sourceId: source?.id ?? null, sourceTitle: source?.title ?? null, sourceUrl: source?.url ?? null }); }}><option value="">No linked DB source</option>{data?.sources.map((source) => <option key={source.id} value={source.id}>{source.title}</option>)}</select></label>
            <label>Evidence note<textarea value={location.note ?? ""} onChange={(event) => updateLocation(index, { note: event.target.value })} rows={2}/></label>
            <button type="button" className="admin-danger-button" onClick={() => setDraft((current) => ({ ...current, locations: current.locations.filter((_, rowIndex) => rowIndex !== index) }))}>REMOVE REGION</button>
          </div>)}</div>
          <div className="section-heading admin-location-heading"><div><h3>Profile image</h3><p>One main photo used on BioDex and HerbDex cards and plant pages. Stored separately from the album.</p></div>{draft.profileImage ? <button type="button" className="admin-danger-button" onClick={() => { setDraft((current) => ({ ...current, profileImage: null })); setFieldErrors((current) => ({ ...current, profileImage: "" })); }}>REMOVE PROFILE IMAGE</button> : <button type="button" className="admin-secondary-button" onClick={() => setDraft((current) => ({ ...current, profileImage: { url: "", caption: "", creator: "", licenseName: "", licenseUrl: "", sourceUrl: "" } }))}>ADD PROFILE IMAGE +</button>}</div>
          {draft.profileImage && <div className="admin-location-row admin-image-row">
            {draft.profileImage.url && <AdminImagePreview src={draft.profileImage.url} name={`${draft.commonName || "Plant"} profile`} />}
            <label>Profile image URL<input type={draft.profileImage.url.startsWith("data:image/") ? "text" : "url"} disabled={draft.profileImage.url.startsWith("data:image/")} aria-invalid={!!fieldErrors.profileImage && !(isImageSourceUrl(draft.profileImage.url.trim()) || isSavedImageDataUrl(draft.profileImage.url.trim()))} placeholder="https://… or upload a file below" value={draft.profileImage.url.startsWith("data:image/") ? "Uploaded image attached · use upload to replace" : draft.profileImage.url} onChange={(event) => { updateProfileImage({ url: event.target.value }); setFieldErrors((current) => ({ ...current, profileImage: "" })); }}/></label>
            <label className="admin-image-upload">Upload profile image<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingImage === "profile"} onChange={(event) => { void uploadProfileImage(event.currentTarget.files?.[0], event.currentTarget); }}/><small>{uploadingImage === "profile" ? "Optimizing image…" : "JPG, PNG, or WebP · up to 8 MB before optimization"}</small></label>
            <label>Image caption<input value={draft.profileImage.caption ?? ""} onChange={(event) => updateProfileImage({ caption: event.target.value })}/></label>
            <label>Creator<input value={draft.profileImage.creator ?? ""} onChange={(event) => updateProfileImage({ creator: event.target.value })}/></label>
            <label>License<input value={draft.profileImage.licenseName ?? ""} onChange={(event) => updateProfileImage({ licenseName: event.target.value })}/></label>
            <label>License URL<input type="url" value={draft.profileImage.licenseUrl ?? ""} onChange={(event) => updateProfileImage({ licenseUrl: event.target.value })}/></label>
            <label>Source page URL *<input type="url" aria-invalid={!!fieldErrors.profileImage && !isImageSourceUrl((draft.profileImage.sourceUrl ?? "").trim())} placeholder="https://…" value={draft.profileImage.sourceUrl ?? ""} onChange={(event) => { updateProfileImage({ sourceUrl: event.target.value }); setFieldErrors((current) => ({ ...current, profileImage: "" })); }}/></label>
          </div>}
          {fieldErrors.profileImage && <p role="alert" className="admin-field-error">{fieldErrors.profileImage}</p>}
          <div className="section-heading admin-location-heading"><div><h3>Album images</h3><p>Additional photos appear in the selected plant’s album. Each image keeps its own source and license credit.</p></div><button type="button" className="admin-secondary-button" onClick={() => setDraft((current) => ({ ...current, images: [...current.images, { url: "", caption: "", creator: "", licenseName: "", licenseUrl: "", sourceUrl: "" }] }))}>ADD ALBUM IMAGE +</button></div>
          <div className="admin-location-editor">{draft.images.map((image, index) => <div className="admin-location-row admin-image-row" key={`image-${index}`}>
            {image.url && <AdminImagePreview src={image.url} name={draft.commonName || "Plant"} />}
            <label>Image URL<input type={image.url.startsWith("data:image/") ? "text" : "url"} disabled={image.url.startsWith("data:image/")} aria-invalid={!!fieldErrors.images && !(isImageSourceUrl(image.url.trim()) || isSavedImageDataUrl(image.url.trim()))} placeholder="https://… or upload a file below" value={image.url.startsWith("data:image/") ? "Uploaded image attached · use upload to replace" : image.url} onChange={(event) => { updateImage(index, { url: event.target.value }); setFieldErrors((current) => ({ ...current, images: "" })); }}/></label>
            <label className="admin-image-upload">Upload album image<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingImage === `album-${index}`} onChange={(event) => { void uploadImage(index, event.currentTarget.files?.[0], event.currentTarget); }}/><small>{uploadingImage === `album-${index}` ? "Optimizing image…" : "JPG, PNG, or WebP · up to 8 MB before optimization"}</small></label>
            <label>Caption<input value={image.caption ?? ""} onChange={(event) => updateImage(index, { caption: event.target.value })}/></label>
            <label>Creator<input value={image.creator ?? ""} onChange={(event) => updateImage(index, { creator: event.target.value })}/></label>
            <label>License<input value={image.licenseName ?? ""} onChange={(event) => updateImage(index, { licenseName: event.target.value })}/></label>
            <label>License URL<input type="url" value={image.licenseUrl ?? ""} onChange={(event) => updateImage(index, { licenseUrl: event.target.value })}/></label>
            <label>Source page URL *<input type="url" aria-invalid={!!fieldErrors.images && !isImageSourceUrl((image.sourceUrl ?? "").trim())} placeholder="https://…" value={image.sourceUrl ?? ""} onChange={(event) => { updateImage(index, { sourceUrl: event.target.value }); setFieldErrors((current) => ({ ...current, images: "" })); }}/></label>
            <button type="button" className="admin-danger-button" onClick={() => { setDraft((current) => ({ ...current, images: current.images.filter((_, rowIndex) => rowIndex !== index) })); setFieldErrors((current) => ({ ...current, images: "" })); }}>REMOVE IMAGE</button>
          </div>)}</div>
          {fieldErrors.images && <p role="alert" className="admin-field-error">{fieldErrors.images}</p>}
          {error && <p role="alert" className="form-error">{error}</p>}{notice && <p role="status" className="form-success">{notice}</p>}
          <div className="admin-form-actions"><button className="admin-action-button" type="submit" disabled={busy}>{busy ? "SAVING…" : "SAVE PLANT RECORD ↗"}</button><button className="admin-secondary-button" type="button" onClick={add}>NEW RECORD</button></div>
        </form>
      </section>
      <section className="admin-record-list"><div className="section-heading"><div><h2>Plant records</h2><p>{data?.plants.length ?? 0} records available to edit</p></div></div><input aria-label="Search plant records" placeholder="Search by plant name…" value={filter} onChange={(event) => setFilter(event.target.value)}/>{!data ? <p>Loading plant records…</p> : data.plants.filter((plant) => `${plant.commonName} ${plant.scientificName} ${plant.family}`.toLowerCase().includes(filter.toLowerCase())).map((plant) => <article className="admin-record-card" key={plant.slug}><div><strong>{plant.commonName}</strong><small>{plant.scientificName} · {plant.locations.length} regions · {plant.verification}</small></div><div><button className="admin-secondary-button" type="button" onClick={() => edit(plant)}>EDIT</button><button className="admin-danger-button" type="button" onClick={() => remove(plant)}>DELETE</button></div></article>)}</section>
    </div>
    <section className="source-notice"><div className="eyebrow">SCIENTIFIC DATA HANDLING</div><p>Candidate distribution is deliberately saved as PENDING with regional precision and no coordinates. A record needs independent review before it is marked verified.</p></section>
  </div>;
}

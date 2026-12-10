import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";
import { AdminAuthUnavailableError, getAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const isImageUrl = (value: string) => /^https:\/\/[^\s]+$/i.test(value)
  || (value.length <= 1_450_000 && /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(value));

export async function GET() {
  try { if (!await getAdminSession()) return NextResponse.json({ error: "Admin access required. Sign in with an administrator account." }, { status: 401 }); }
  catch (error) { if (error instanceof AdminAuthUnavailableError) return NextResponse.json({ error: error.message }, { status: 503 }); throw error; }
  const sql = neon(process.env.DATABASE_URL!);
  try {
    const plants = await sql`
      SELECT s.id, s.slug, s."commonName", s."scientificName", COALESCE(f.name, 'Unknown family') AS family,
        s.description, s."ecologyNote", s."originNote", s."profileImageUrl", s."profileImageCaption", s."profileImageCreator",
        s."profileImageLicenseName", s."profileImageLicenseUrl", s."profileImageSourceUrl", s.verification::text AS verification,
        COALESCE((SELECT json_agg(json_build_object('id', d.id, 'regionId', d."regionId", 'rangeStatus', d."rangeStatus"::text,
          'recordType', d."recordType"::text, 'verification', d.verification::text, 'note', d.note,
          'sourceId', d."sourceId", 'sourceTitle', src.title, 'sourceUrl', src.url, 'provinceId', d."provinceId",
          'localityId', d."localityId", 'precision', d.precision::text, 'recordYear', d."recordYear", 'latitude', d.latitude, 'longitude', d.longitude))
          FROM "DistributionRecord" d LEFT JOIN "Source" src ON src.id = d."sourceId" WHERE d."speciesId" = s.id), '[]'::json) AS locations,
        COALESCE((SELECT json_agg(json_build_object('id', i.id, 'url', i.url, 'caption', i.caption, 'creator', i.creator,
          'licenseName', i."licenseName", 'licenseUrl', i."licenseUrl", 'sourceUrl', i."sourceUrl", 'displayAllowed', i."displayAllowed", 'verification', i.verification::text)) FROM "Image" i WHERE i."speciesId" = s.id), '[]'::json) AS images
      FROM "Species" s LEFT JOIN "Family" f ON f.id = s."familyId" ORDER BY s."commonName"
    `;
    const regions = await sql`SELECT id, name FROM "Region" ORDER BY name`;
    const sources = await sql`SELECT id, title, url FROM "Source" ORDER BY title LIMIT 250`;
    return NextResponse.json({ plants: plants.map((plant) => ({
      ...plant,
      family: plant.family ?? "Unknown family",
      profileImage: plant.profileImageUrl ? {
        url: plant.profileImageUrl,
        caption: plant.profileImageCaption,
        creator: plant.profileImageCreator,
        licenseName: plant.profileImageLicenseName,
        licenseUrl: plant.profileImageLicenseUrl,
        sourceUrl: plant.profileImageSourceUrl,
      } : null,
    })), regions, sources }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Admin records could not be loaded." }, { status: 503 }); }
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Cross-origin admin changes are blocked." }, { status: 403 });
  let actor: Awaited<ReturnType<typeof getAdminSession>>;
  try { actor = await getAdminSession(); }
  catch (error) { if (error instanceof AdminAuthUnavailableError) return NextResponse.json({ error: error.message }, { status: 503 }); throw error; }
  if (!actor) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  let data: Record<string, unknown>;
  try { data = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const sql = neon(process.env.DATABASE_URL!);
  try {
    if (data.action === "delete") {
      const slug = typeof data.slug === "string" ? data.slug : "";
      const [toDelete] = await sql`SELECT id, "commonName" FROM "Species" WHERE slug=${slug}` as Array<{ id: number; commonName: string }>;
      if (!toDelete) return NextResponse.json({ error: "Plant not found." }, { status: 404 });
      await sql`DELETE FROM "ClaimSource" WHERE "claimId" IN (SELECT mc.id FROM "MedicinalClaim" mc JOIN "MedicinalProfile" mp ON mp.id=mc."profileId" WHERE mp."speciesId"=${toDelete.id})`;
      await sql`DELETE FROM "MedicinalClaim" WHERE "profileId" IN (SELECT id FROM "MedicinalProfile" WHERE "speciesId"=${toDelete.id})`;
      await sql`DELETE FROM "MedicinalProfile" WHERE "speciesId"=${toDelete.id}`;
      await sql`DELETE FROM "DistributionRecord" WHERE "speciesId"=${toDelete.id}`;
      await sql`DELETE FROM "Image" WHERE "speciesId"=${toDelete.id}`;
      await sql`DELETE FROM "SpeciesSource" WHERE "speciesId"=${toDelete.id}`;
      await sql`DELETE FROM "SpeciesName" WHERE "speciesId"=${toDelete.id}`;
      await sql`DELETE FROM "ResearchReview" WHERE "targetType"='SPECIES'::"ReviewTarget" AND "targetId"=${toDelete.id}`;
      const [deleted] = await sql`DELETE FROM "Species" WHERE id=${toDelete.id} RETURNING id, "commonName"` as Array<{ id: number; commonName: string }>;
      if (!deleted) return NextResponse.json({ error: "Plant not found." }, { status: 404 });
      return NextResponse.json({ ok: true });
    }
    if (data.action !== "save") return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    const id = Number(data.id);
    const slug = typeof data.slug === "string" ? data.slug.trim().toLowerCase() : "";
    const name = typeof data.commonName === "string" ? data.commonName.trim() : "";
    const scientificName = typeof data.scientificName === "string" ? data.scientificName.trim() : "";
    const family = typeof data.family === "string" ? data.family.trim() : "";
    const fieldErrors: Record<string, string> = {};
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fieldErrors.slug = "Use lowercase letters, numbers, and hyphens only.";
    if (!name) fieldErrors.commonName = "Enter a common name."; else if (name.length > 140) fieldErrors.commonName = "Use 140 characters or fewer.";
    if (!scientificName) fieldErrors.scientificName = "Enter a scientific name."; else if (scientificName.length > 180) fieldErrors.scientificName = "Use 180 characters or fewer.";
    if (!family) fieldErrors.family = "Enter a plant family."; else if (family.length > 120) fieldErrors.family = "Use 120 characters or fewer.";
    if (Object.keys(fieldErrors).length) return NextResponse.json({ error: "Review the highlighted fields.", fieldErrors }, { status: 400 });
    const locations = Array.isArray(data.locations) ? data.locations.slice(0, 100) : [];
    const invalidLocationIndex = locations.findIndex((item) => !item || typeof item !== "object" || !Number.isInteger(Number((item as Record<string, unknown>).regionId)) || Number((item as Record<string, unknown>).regionId) <= 0);
    if (invalidLocationIndex >= 0) return NextResponse.json({ error: "Review the regional records.", fieldErrors: { [`location-${invalidLocationIndex}`]: `Choose a region for regional record ${invalidLocationIndex + 1}, or remove that record.` } }, { status: 400 });
    const images = (Array.isArray(data.images) ? data.images : []).slice(0, 12);
    const invalidImageIndex = images.findIndex((image) => !image || typeof image !== "object" || !isImageUrl(String((image as Record<string, unknown>).url ?? "").trim()) || !/^https:\/\/[^\s]+$/i.test(String((image as Record<string, unknown>).sourceUrl ?? "").trim()));
    if (invalidImageIndex >= 0) return NextResponse.json({ error: "Complete or remove each image entry.", fieldErrors: { images: `Image ${invalidImageIndex + 1}: use a public HTTPS image URL or upload an image file, and include its HTTPS source page URL.` } }, { status: 400 });
    const profile = data.profileImage && typeof data.profileImage === "object" ? data.profileImage as Record<string, unknown> : {};
    const profileImageUrl = typeof profile.url === "string" ? profile.url.trim() : "";
    const profileImageSourceUrl = typeof profile.sourceUrl === "string" ? profile.sourceUrl.trim() : "";
    if (profileImageUrl && (!isImageUrl(profileImageUrl) || !/^https:\/\/[^\s]+$/i.test(profileImageSourceUrl))) {
      return NextResponse.json({ error: "Complete the profile image or remove it.", fieldErrors: { profileImage: "Use a public HTTPS image URL or upload a file, and include the image’s HTTPS source page URL." } }, { status: 400 });
    }
    const [existing] = Number.isInteger(id) && id > 0
      ? await sql`SELECT id FROM "Species" WHERE id = ${id} LIMIT 1` as Array<{ id: number }>
      : await sql`SELECT id FROM "Species" WHERE slug = ${slug} LIMIT 1` as Array<{ id: number }>;
    const [slugOwner] = await sql`SELECT id FROM "Species" WHERE slug = ${slug} LIMIT 1` as Array<{ id: number }>;
    if (slugOwner && slugOwner.id !== existing?.id) return NextResponse.json({ error: "That record ID is already in use. Choose another ID or open the matching plant to edit it." }, { status: 409 });
    let familyId = (await sql`SELECT id FROM "Family" WHERE lower(name) = lower(${family}) LIMIT 1` as Array<{ id: number }>)[0]?.id;
    if (!familyId) familyId = (await sql`INSERT INTO "Family" (name) VALUES (${family}) RETURNING id` as Array<{ id: number }>)[0].id;
    const description = typeof data.description === "string" ? data.description.slice(0, 6000) : null;
    const ecology = typeof data.ecologyNote === "string" ? data.ecologyNote.slice(0, 6000) : null;
    const originNote = typeof data.originNote === "string" ? data.originNote.slice(0, 6000) : null;
    const profileImageCaption = profileImageUrl ? String(profile.caption ?? "").slice(0, 500) || null : null;
    const profileImageCreator = profileImageUrl ? String(profile.creator ?? "").slice(0, 200) || null : null;
    const profileImageLicenseName = profileImageUrl ? String(profile.licenseName ?? "").slice(0, 120) || null : null;
    const profileImageLicenseUrl = profileImageUrl ? String(profile.licenseUrl ?? "").slice(0, 1000) || null : null;
    const profileImageSource = profileImageUrl ? profileImageSourceUrl : null;
    const plant = existing
      ? (await sql`UPDATE "Species" SET slug=${slug}, "commonName"=${name}, "scientificName"=${scientificName}, "familyId"=${familyId}, description=${description}, "ecologyNote"=${ecology}, "originNote"=${originNote}, "profileImageUrl"=${profileImageUrl || null}, "profileImageCaption"=${profileImageCaption}, "profileImageCreator"=${profileImageCreator}, "profileImageLicenseName"=${profileImageLicenseName}, "profileImageLicenseUrl"=${profileImageLicenseUrl}, "profileImageSourceUrl"=${profileImageSource}, "updatedAt"=now() WHERE id=${existing.id} RETURNING id` as Array<{ id: number }>)[0]
      : (await sql`INSERT INTO "Species" (slug,"commonName","scientificName",genus,epithet,kingdom,"familyId","categoryId",description,"ecologyNote","originNote","profileImageUrl","profileImageCaption","profileImageCreator","profileImageLicenseName","profileImageLicenseUrl","profileImageSourceUrl",verification,"updatedAt") VALUES (${slug},${name},${scientificName},${scientificName.split(/\s+/)[0] ?? "Unknown"},${scientificName.split(/\s+/)[1] ?? "sp."},'PLANTAE'::"Kingdom",${familyId},(SELECT id FROM "Category" ORDER BY id LIMIT 1),${description},${ecology},${originNote},${profileImageUrl || null},${profileImageCaption},${profileImageCreator},${profileImageLicenseName},${profileImageLicenseUrl},${profileImageSource},'PENDING'::"Verification",now()) RETURNING id` as Array<{ id: number }>)[0];
    const linkedSources = Array.isArray(data.sources) ? data.sources : [];
    for (const item of linkedSources) {
      if (!item || typeof item !== "object") continue;
      const id = Number((item as Record<string, unknown>).id);
      if (Number.isInteger(id) && id > 0) await sql`INSERT INTO "SpeciesSource" ("speciesId","sourceId") VALUES (${plant.id},${id}) ON CONFLICT DO NOTHING`;
    }
    const keepLocationIds: number[] = [];
    for (const item of locations) {
      if (!item || typeof item !== "object") continue;
      const location = item as Record<string, unknown>;
      const regionId = Number(location.regionId);
      if (!Number.isInteger(regionId) || regionId <= 0) continue;
      const type = ["HERBARIUM_SPECIMEN","TRADITIONAL_KNOWLEDGE","LITERATURE","PRODUCTION_STATISTIC","CULTIVAR_RECORD","OBSERVATION"].includes(String(location.recordType)) ? String(location.recordType) : "LITERATURE";
      const note = typeof location.note === "string" ? location.note.slice(0, 3000) : "Candidate regional range; needs verification.";
      const sourceId = location.sourceId ? Number(location.sourceId) : null;
      const id = Number(location.id);
      if (Number.isInteger(id) && id > 0) {
        await sql`UPDATE "DistributionRecord" SET "regionId"=${regionId},"recordType"=${type}::"RecordType",note=${note},"sourceId"=${sourceId},verification=${location.verification === "VERIFIED" ? "VERIFIED" : location.verification === "UNVERIFIED" ? "UNVERIFIED" : "PENDING"}::"Verification","updatedAt"=now() WHERE id=${id} AND "speciesId"=${plant.id}`;
        keepLocationIds.push(id);
      } else {
        const inserted = await sql`INSERT INTO "DistributionRecord" ("speciesId","regionId","rangeStatus","recordType",precision,verification,note,"sourceId","updatedAt") VALUES (${plant.id},${regionId},'UNKNOWN'::"RangeStatus",${type}::"RecordType",'REGION'::"Precision",'PENDING'::"Verification",${note},${sourceId},now()) RETURNING id` as Array<{id:number}>;
        keepLocationIds.push(inserted[0].id);
      }
    }
    if (keepLocationIds.length) await sql`DELETE FROM "DistributionRecord" WHERE "speciesId"=${plant.id} AND NOT (id = ANY(${keepLocationIds}))`;
    else await sql`DELETE FROM "DistributionRecord" WHERE "speciesId"=${plant.id}`;
    const keepImageIds: number[] = [];
    for (const image of images) {
      if (!image || typeof image !== "object") continue;
      const record = image as Record<string, unknown>;
      const url = typeof record.url === "string" ? record.url.trim() : "";
      const sourceUrl = typeof record.sourceUrl === "string" ? record.sourceUrl.trim() : "";
      if (!isImageUrl(url) || !/^https:\/\/[^\s]+$/i.test(sourceUrl)) continue;
      const id = Number(record.id);
      if (Number.isInteger(id) && id > 0) {
        await sql`UPDATE "Image" SET url=${url},caption=${String(record.caption ?? "").slice(0,500)},creator=${String(record.creator ?? "").slice(0,200)},"licenseName"=${String(record.licenseName ?? "").slice(0,120)},"licenseUrl"=${String(record.licenseUrl ?? "").slice(0,1000)},"sourceUrl"=${sourceUrl} WHERE id=${id} AND "speciesId"=${plant.id}`;
        keepImageIds.push(id);
      } else {
        const inserted = await sql`INSERT INTO "Image" ("speciesId", url, caption, creator, "licenseName", "licenseUrl", "sourceUrl", "displayAllowed", verification) VALUES (${plant.id},${url},${String(record.caption ?? "").slice(0,500)},${String(record.creator ?? "").slice(0,200)},${String(record.licenseName ?? "").slice(0,120)},${String(record.licenseUrl ?? "").slice(0,1000)},${sourceUrl},true,'PENDING'::"Verification") RETURNING id` as Array<{id:number}>;
        keepImageIds.push(inserted[0].id);
      }
    }
    if (keepImageIds.length) await sql`DELETE FROM "Image" WHERE "speciesId"=${plant.id} AND NOT (id = ANY(${keepImageIds}))`;
    else await sql`DELETE FROM "Image" WHERE "speciesId"=${plant.id}`;
    await sql`INSERT INTO "ResearchReview" ("targetType", "targetId", "reviewerId", status, note) VALUES ('SPECIES'::"ReviewTarget", ${plant.id}, ${Number(actor.id)}, 'PENDING'::"Verification", ${`${existing ? "Updated" : "Created"} ${name}`})`;
    return NextResponse.json({ ok: true, slug });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String((error as { code: unknown }).code) : "";
    const details = typeof error === "object" && error !== null ? error as { name?: unknown; message?: unknown; table?: unknown; column?: unknown; constraint?: unknown; cause?: unknown } : {};
    const cause = typeof details.cause === "object" && details.cause !== null ? details.cause as { name?: unknown; message?: unknown; code?: unknown } : {};
    const redact = (value: unknown) => String(value ?? "").replace(/\b(?:postgres(?:ql)?|https?):\/\/[^\s'"<>]+/gi, "[redacted-url]").replace(/password\s*[:=]\s*[^\s,;]+/gi, "password=[redacted]").slice(0, 300);
    const message = redact(details.message ?? error);
    const safeDetails = {
      type: typeof error,
      name: redact(details.name || (error instanceof Error ? error.name : "")),
      code,
      table: details.table,
      column: details.column,
      constraint: details.constraint,
      message,
      causeName: redact(cause.name),
      causeCode: redact(cause.code),
      causeMessage: redact(cause.message),
    };
    console.error("Admin plant save failed", safeDetails);
    if (code === "23505") return NextResponse.json({ error: "A record with these details already exists. Check the slug and try again." }, { status: 409 });
    if (code === "23503") return NextResponse.json({ error: "A linked family, region, or source is no longer available. Reload the page and review those selections." }, { status: 400 });
    if (code === "23502") return NextResponse.json({ error: "A required database value was missing. The issue has been logged for the administrator; your form is still here." }, { status: 400 });
    if (["22P02", "22001", "23514"].includes(code)) return NextResponse.json({ error: "One of the entered values is invalid or too long. Review the form and try again." }, { status: 400 });
    const diagnostic = process.env.NODE_ENV === "development" ? ` (${safeDetails.name || safeDetails.type}${code ? ` ${code}` : ""}: ${message || "no error message"})` : "";
    return NextResponse.json({ error: `The plant could not be saved because the database request failed${diagnostic}. Your form is still here; try again or contact the administrator with the time of this attempt.` }, { status: 503 });
  }
}

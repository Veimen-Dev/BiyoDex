import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!await getAdminSession()) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const sql = neon(process.env.DATABASE_URL!);
  try {
    const plants = await sql`
      SELECT s.id, s.slug, s."commonName", s."scientificName", COALESCE(f.name, 'Unknown family') AS family,
        s.description, s."ecologyNote", s."originNote", s."profileImageUrl", s.verification::text AS verification,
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
    return NextResponse.json({ plants: plants.map((plant) => ({ ...plant, family: plant.family ?? "Unknown family" })), regions, sources }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Admin records could not be loaded." }, { status: 503 }); }
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Cross-origin admin changes are blocked." }, { status: 403 });
  const actor = await getAdminSession();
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
    const slug = typeof data.slug === "string" ? data.slug.trim().toLowerCase() : "";
    const name = typeof data.commonName === "string" ? data.commonName.trim() : "";
    const scientificName = typeof data.scientificName === "string" ? data.scientificName.trim() : "";
    const family = typeof data.family === "string" ? data.family.trim() : "";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !name || !scientificName || !family || name.length > 140 || scientificName.length > 180 || family.length > 120) return NextResponse.json({ error: "Provide a valid slug, common name, scientific name, and family." }, { status: 400 });
    const [existing] = await sql`SELECT id FROM "Species" WHERE slug = ${slug} LIMIT 1` as Array<{ id: number }>;
    let familyId = (await sql`SELECT id FROM "Family" WHERE lower(name) = lower(${family}) LIMIT 1` as Array<{ id: number }>)[0]?.id;
    if (!familyId) familyId = (await sql`INSERT INTO "Family" (name) VALUES (${family}) RETURNING id` as Array<{ id: number }>)[0].id;
    const description = typeof data.description === "string" ? data.description.slice(0, 6000) : null;
    const profileImageUrl = typeof data.profileImageUrl === "string" && /^https:\/\//i.test(data.profileImageUrl) ? data.profileImageUrl.slice(0, 2000) : null;
    const ecology = typeof data.ecologyNote === "string" ? data.ecologyNote.slice(0, 6000) : null;
    const originNote = typeof data.originNote === "string" ? data.originNote.slice(0, 6000) : null;
    const plant = existing
      ? (await sql`UPDATE "Species" SET "commonName"=${name}, "scientificName"=${scientificName}, "familyId"=${familyId}, description=${description}, "ecologyNote"=${ecology}, "originNote"=${originNote}, "updatedAt"=now() WHERE id=${existing.id} RETURNING id` as Array<{ id: number }>)[0]
      : (await sql`INSERT INTO "Species" (slug,"commonName","scientificName",genus,epithet,kingdom,"familyId","categoryId",description,"ecologyNote","originNote",verification,"updatedAt") VALUES (${slug},${name},${scientificName},${scientificName.split(/\s+/)[0] ?? "Unknown"},${scientificName.split(/\s+/)[1] ?? "sp."},'PLANTAE'::"Kingdom",${familyId},(SELECT id FROM "Category" WHERE slug='plant-species' LIMIT 1),${description},${ecology},${originNote},'PENDING'::"Verification",now()) RETURNING id` as Array<{ id: number }>)[0];
    await sql`UPDATE "Species" SET "profileImageUrl"=${profileImageUrl}, "updatedAt"=now() WHERE id=${plant.id}`;
    const linkedSources = Array.isArray(data.sources) ? data.sources : [];
    for (const item of linkedSources) {
      if (!item || typeof item !== "object") continue;
      const id = Number((item as Record<string, unknown>).id);
      if (Number.isInteger(id) && id > 0) await sql`INSERT INTO "SpeciesSource" ("speciesId","sourceId") VALUES (${plant.id},${id}) ON CONFLICT DO NOTHING`;
    }
    const locations = Array.isArray(data.locations) ? data.locations.slice(0, 100) : [];
    const keepLocationIds: number[] = [];
    for (const item of locations) {
      if (!item || typeof item !== "object") continue;
      const location = item as Record<string, unknown>;
      const regionId = Number(location.regionId);
      if (!Number.isInteger(regionId)) continue;
      const type = ["HERBARIUM_SPECIMEN","TRADITIONAL_KNOWLEDGE","LITERATURE","PRODUCTION_STATISTIC","CULTIVAR_RECORD","OBSERVATION"].includes(String(location.recordType)) ? String(location.recordType) : "LITERATURE";
      const note = typeof location.note === "string" ? location.note.slice(0, 3000) : "Candidate regional range; pending source review.";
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
    const images = (Array.isArray(data.images) ? data.images : []).slice(0, 12);
    const keepImageIds: number[] = [];
    for (const image of images) {
      if (!image || typeof image !== "object") continue;
      const record = image as Record<string, unknown>;
      const url = typeof record.url === "string" ? record.url.trim() : "";
      const sourceUrl = typeof record.sourceUrl === "string" ? record.sourceUrl.trim() : "";
      if (!/^https:\/\//i.test(url) || !/^https:\/\//i.test(sourceUrl)) continue;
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
    const dbError = error as { code?: string; constraint?: string; table?: string; column?: string; message?: string };
    console.error("Admin species save failed", { code: dbError.code, constraint: dbError.constraint, table: dbError.table, column: dbError.column, message: dbError.message });
    const knownErrors: Record<string, { message: string; status: number }> = {
      "42703": { message: "The database is connected, but this save references a field missing from its schema. The admin error has been logged for investigation.", status: 503 },
      "22P02": { message: "One of the selected record values is invalid. Review the region, record type, and status fields.", status: 400 },
      "23502": { message: "A required record field was rejected by the database. Reload the page and try again; if it continues, contact the administrator.", status: 503 },
      "23503": { message: "A selected region or source is no longer available. Refresh the admin page, choose it again, and retry.", status: 400 },
      "23505": { message: "A record with this slug or linked value already exists. Check the record slug and retry.", status: 409 },
      "22001": { message: "One of the text fields is too long for the database. Shorten it and try again.", status: 400 },
    };
    const failure = dbError.code ? knownErrors[dbError.code] : undefined;
    return NextResponse.json({ error: failure?.message ?? "The database could not save this record. Your form is still here; try again or contact the administrator." }, { status: failure?.status ?? 503 });
  }
}


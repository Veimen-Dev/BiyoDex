import { neon } from "@neondatabase/serverless";
import { herbProfiles, type HerbProfile } from "@/features/herbdex/plants";

export type PlantRecord = HerbProfile & {
  description: string | null;
  ecologyNote: string | null;
  originStatus: string;
  originNote: string | null;
  taxonomyStatus: string;
  verification: string;
  dohEndorsed: boolean;
  medicinalSummary: string | null;
  partsUsed: string | null;
  profileImageUrl: string | null;
  distributionRecords: DistributionRecord[];
  databaseSources: DatabaseSource[];
  medicinalClaims: MedicinalClaim[];
  databaseImages: DatabasePlantImage[];
};

export type DatabasePlantImage = { url: string; caption: string | null; creator: string | null; licenseName: string | null; licenseUrl: string | null; sourceUrl: string | null };

export type DistributionRecord = {
  region: string;
  province: string | null;
  locality: string | null;
  rangeStatus: string;
  recordType: string;
  precision: string;
  latitude: number | null;
  longitude: number | null;
  note: string | null;
  verification: string;
};

export type DatabaseSource = {
  title: string;
  url: string | null;
  organization: string | null;
  year: number | null;
  sourceType: string;
  verification: string;
};

export type MedicinalClaim = {
  kind: string;
  text: string;
  evidence: string;
  verification: string;
  sources: Pick<DatabaseSource, "title" | "url" | "organization" | "year">[];
};

export type GeoOccurrence = DistributionRecord & {
  id: number;
  speciesSlug: string;
  speciesName: string;
  scientificName: string;
  recordYear: number | null;
  verification: string;
  sourceTitle: string | null;
  sourceUrl: string | null;
  sourceType: string | null;
};

export type EcoSpecies = {
  slug: string;
  name: string;
  scientificName: string;
  family: string;
  ecologyNote: string | null;
  originStatus: string;
  taxonomyStatus: string;
  verification: string;
  conservationCode: string | null;
  conservationName: string | null;
  distributionCount: number;
};

export type RegionalPlantRecord = {
  regionName: string;
  speciesSlug: string;
  speciesName: string;
  scientificName: string;
  recordType: string;
  rangeStatus: string;
  verification: string;
  recordYear: number | null;
  sourceTitle: string | null;
  sourceUrl: string | null;
  recordCount: number;
};

function localRecord(profile: HerbProfile): PlantRecord {
  const hasCitation = profile.references.some((reference) => /^https?:\/\//i.test(reference.url));
  return {
    ...profile,
    sourceStatus: hasCitation ? "LOCAL PROFILE · CITATION LINKS AVAILABLE" : "LOCAL PROFILE · NO CITATION LINK",
    description: null,
    ecologyNote: null,
    originStatus: "UNKNOWN",
    originNote: null,
    taxonomyStatus: profile.taxonomicConflict ? "DISPUTED" : "PENDING",
    verification: "PENDING",
    dohEndorsed: true,
    medicinalSummary: null,
    partsUsed: null,
    profileImageUrl: null,
    distributionRecords: [],
    databaseSources: [],
    medicinalClaims: [],
    databaseImages: [],
  };
}

async function queryPlants(search = "", slug?: string, medicinalOnly = false): Promise<PlantRecord[]> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    const profiles = (slug ? herbProfiles.filter((plant) => plant.slug === slug) : herbProfiles);
    const query = search.trim().toLocaleLowerCase();
    return profiles
      .filter((plant) => !query || [plant.name, plant.scientificName, plant.family, ...(plant.keywords ?? [])].join(" ").toLocaleLowerCase().includes(query))
      .map(localRecord);
  }

  const sql = neon(connectionString);
  let records;
  try {
  records = await sql.query(`
    SELECT
      s.slug,
      s."commonName" AS name,
      s."scientificName",
      s."profileImageUrl" AS "profileImageUrl",
      COALESCE(f.name, 'Unknown family') AS family,
      s.description,
      s."ecologyNote",
      s."originStatus"::text AS "originStatus",
      s."originNote",
      s."taxonomyStatus"::text AS "taxonomyStatus",
      s."taxonomyNote" AS "taxonomyNote",
      s.verification::text AS verification,
      mp."dohEndorsed" AS "dohEndorsed",
      mp.summary AS "medicinalSummary",
      mp."partsUsed" AS "partsUsed",
      '[]'::json AS "databaseImages",
      COALESCE((
        SELECT json_agg(json_build_object(
          'region', r.name,
          'province', p.name,
          'locality', l.name,
          'rangeStatus', d."rangeStatus"::text,
      'recordType', d."recordType"::text,
          'precision', d.precision::text,
          'latitude', d.latitude,
          'longitude', d.longitude,
          'note', d.note,
          'verification', d.verification::text
        ) ORDER BY (l.name IS NULL), r.name, p.name)
        FROM (
          SELECT * FROM "DistributionRecord" WHERE "speciesId" = s.id
          ORDER BY ("localityId" IS NULL), "recordType"
          LIMIT 8
        ) d
        JOIN "Region" r ON r.id = d."regionId"
        LEFT JOIN "Province" p ON p.id = d."provinceId"
        LEFT JOIN "Locality" l ON l.id = d."localityId"
      ), '[]'::json) AS "distributionRecords",
      COALESCE((
        SELECT json_agg(json_build_object(
          'title', src.title,
          'url', src.url,
          'organization', src.organization,
          'year', src.year,
          'sourceType', src."sourceType"::text,
          'verification', src.verification::text
        ) ORDER BY src.title)
        FROM "SpeciesSource" ss
        JOIN "Source" src ON src.id = ss."sourceId"
        WHERE ss."speciesId" = s.id
      ), '[]'::json) AS "databaseSources",
      COALESCE((
        SELECT json_agg(json_build_object(
          'kind', mc.kind::text,
          'text', mc.text,
          'evidence', mc.evidence::text,
          'verification', mc.verification::text,
          'sources', COALESCE((
            SELECT json_agg(json_build_object(
              'title', src.title,
              'url', src.url,
              'organization', src.organization,
              'year', src.year
            ) ORDER BY src.title)
            FROM "ClaimSource" cs
            JOIN "Source" src ON src.id = cs."sourceId"
            WHERE cs."claimId" = mc.id
          ), '[]'::json)
        ) ORDER BY mc.kind, mc.id)
        FROM (
          SELECT mc.* FROM "MedicinalClaim" mc
          JOIN "MedicinalProfile" mp2 ON mp2.id = mc."profileId"
          WHERE mp2."speciesId" = s.id
          ORDER BY mc.kind, mc.id
          LIMIT 12
        ) mc
      ), '[]'::json) AS "medicinalClaims"
    FROM "Species" s
    LEFT JOIN "Family" f ON f.id = s."familyId"
    LEFT JOIN "MedicinalProfile" mp ON mp."speciesId" = s.id
    WHERE ($1 = ''
      OR s."commonName" ILIKE '%' || $1 || '%'
      OR s."scientificName" ILIKE '%' || $1 || '%'
      OR COALESCE(f.name, '') ILIKE '%' || $1 || '%'
      OR EXISTS (
        SELECT 1 FROM "SpeciesName" sn
        WHERE sn."speciesId" = s.id AND sn.name ILIKE '%' || $1 || '%'
      ))
      AND ($2::text IS NULL OR s.slug = $2)
      AND (NOT $3::boolean OR COALESCE(mp."dohEndorsed", false) = true)
    ORDER BY s."commonName"
  `, [search.trim(), slug ?? null, medicinalOnly]);
  } catch (error) {
    console.error("BiyoDex plant query failed; showing the local species index as a fallback.", error);
    const profiles = slug ? herbProfiles.filter((plant) => plant.slug === slug) : herbProfiles;
    const query = search.trim().toLocaleLowerCase();
    return profiles.filter((plant) => !query || [plant.name, plant.scientificName, plant.family, ...(plant.keywords ?? [])].join(" ").toLocaleLowerCase().includes(query)).map(localRecord);
  }

  let imageRecords: { slug: string; images: DatabasePlantImage[] }[] = [];
  try {
    imageRecords = await sql`
      SELECT s.slug,
        json_agg(json_build_object(
          'url', i.url,
          'caption', i.caption,
          'creator', i.creator,
          'licenseName', i."licenseName",
          'licenseUrl', i."licenseUrl",
          'sourceUrl', i."sourceUrl"
        ) ORDER BY i.id) AS images
      FROM "Image" i
      JOIN "Species" s ON s.id = i."speciesId"
      WHERE i."displayAllowed" = true
      GROUP BY s.slug
    ` as unknown as typeof imageRecords;
  } catch (error) {
    console.error("BiyoDex image query failed; species profiles will load without database images.", error);
  }
  const imagesBySlug = new Map(imageRecords.map((record) => [record.slug, record.images ?? []]));

  return records.map((record) => {
    const profile = herbProfiles.find((plant) => plant.slug === record.slug);
    const verification = record.verification;
    const taxonomyStatus = record.taxonomyStatus;
    return {
      ...(profile ?? {
        keywords: [],
        references: [],
        taxonomicConflict: false,
        taxonomicNote: undefined,
      }),
      slug: record.slug,
      name: record.name,
      scientificName: record.scientificName,
      family: record.family ?? "Unknown family",
      sourceStatus: verification === "VERIFIED"
        ? "RECORD VERIFIED"
        : (record.databaseSources ?? []).some((source: DatabaseSource) => source.url && /^https?:\/\//i.test(source.url))
          ? "CITATIONS LINKED · REVIEW PENDING"
          : "NO CITATION LINK",
      botanicalSummary: record.description ?? profile?.botanicalSummary ?? "No botanical description is recorded yet.",
      sourceHabitat: record.ecologyNote ?? profile?.sourceHabitat ?? "No habitat note is recorded yet.",
      philippineStatus: record.originNote ?? `Origin status: ${record.originStatus.toLowerCase()}.`,
      description: record.description,
      ecologyNote: record.ecologyNote,
      originStatus: record.originStatus,
      originNote: record.originNote,
      taxonomyStatus,
      taxonomicNote: record.taxonomyNote,
      verification,
      dohEndorsed: record.dohEndorsed ?? false,
      medicinalSummary: record.medicinalSummary,
      partsUsed: record.partsUsed,
      profileImageUrl: record.profileImageUrl ?? null,
      distributionRecords: record.distributionRecords ?? [],
      databaseSources: record.databaseSources ?? [],
      medicinalClaims: record.medicinalClaims ?? [],
      databaseImages: imagesBySlug.get(record.slug) ?? [],
    };
  });
}

export function getPlantRecords(search = "") {
  return queryPlants(search);
}

export function getHerbDexRecords() {
  return queryPlants("", undefined, true);
}

export async function getPlantRecord(slug: string) {
  return (await queryPlants("", slug))[0] ?? null;
}

export async function getHerbDexRecord(slug: string) {
  return (await queryPlants("", slug, true))[0] ?? null;
}

export async function getGeoOccurrences(): Promise<GeoOccurrence[]> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return [];
  const sql = neon(connectionString);
  const records = await sql`
    SELECT
      d.id,
      s.slug AS "speciesSlug",
      s."commonName" AS "speciesName",
      s."scientificName",
      r.name AS region,
      p.name AS province,
      l.name AS locality,
      d."rangeStatus"::text AS "rangeStatus",
      d."recordType"::text AS "recordType",
      d.precision::text AS precision,
      NULL::int AS "recordYear",
      d.latitude,
      d.longitude,
      d.note,
      d.verification::text AS verification,
      src.title AS "sourceTitle",
      src.url AS "sourceUrl",
      src."sourceType"::text AS "sourceType"
    FROM "DistributionRecord" d
    JOIN "Species" s ON s.id = d."speciesId"
    JOIN "Region" r ON r.id = d."regionId"
    LEFT JOIN "Province" p ON p.id = d."provinceId"
    LEFT JOIN "Locality" l ON l.id = d."localityId"
    LEFT JOIN "Source" src ON src.id = d."sourceId"
    ORDER BY s."commonName", r.name, p.name, l.name, d.id
  `;
  return records as unknown as GeoOccurrence[];
}

export async function getEcoSpecies(): Promise<EcoSpecies[]> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return [];
  const sql = neon(connectionString);
  const records = await sql`
    SELECT
      s.slug,
      s."commonName" AS name,
      s."scientificName",
      COALESCE(f.name, 'Unknown family') AS family,
      s."ecologyNote",
      s."originStatus"::text AS "originStatus",
      s."taxonomyStatus"::text AS "taxonomyStatus",
      s.verification::text AS verification,
      cs.code AS "conservationCode",
      cs.name AS "conservationName",
      count(DISTINCT d.id)::int AS "distributionCount"
    FROM "Species" s
    LEFT JOIN "Family" f ON f.id = s."familyId"
    LEFT JOIN "ConservationStatus" cs ON cs.id = s."conservationStatusId"
    LEFT JOIN "DistributionRecord" d ON d."speciesId" = s.id
    GROUP BY s.id, f.name, cs.id
    ORDER BY s."commonName"
  `;
  return records as unknown as EcoSpecies[];
}

export async function getRegionalPlantRecords(): Promise<RegionalPlantRecord[]> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return [];
  const sql = neon(connectionString);
  const records = await sql`
    SELECT
      r.name AS "regionName",
      s.slug AS "speciesSlug",
      s."commonName" AS "speciesName",
      s."scientificName",
      d."recordType"::text AS "recordType",
      d."rangeStatus"::text AS "rangeStatus",
      d.verification::text AS verification,
      NULL::int AS "recordYear",
      src.title AS "sourceTitle",
      src.url AS "sourceUrl",
      count(*)::int AS "recordCount"
    FROM "DistributionRecord" d
    JOIN "Region" r ON r.id = d."regionId"
    JOIN "Species" s ON s.id = d."speciesId"
    LEFT JOIN "Source" src ON src.id = d."sourceId"
    GROUP BY r.name, s.slug, s."commonName", s."scientificName", d."recordType", d."rangeStatus", d.verification, src.title, src.url
    ORDER BY r.name, s."commonName", d."recordType"
  `;
  return records as unknown as RegionalPlantRecord[];
}

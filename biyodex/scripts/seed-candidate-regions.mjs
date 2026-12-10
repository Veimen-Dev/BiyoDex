import { neon } from "@neondatabase/serverless";
import { regionCandidates } from "../src/features/geoscan/region-candidates.ts";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
const sql = neon(process.env.DATABASE_URL);
const regionCodes = { "01": "I", "02": "II", "03": "III", "04A": "IV-A", "05": "V", "06": "VI", "07": "VII", "08": "VIII", "09": "IX", "10": "X", "11": "XI", "12": "XII", "13": "NCR", "14": "CAR", "16": "XIII", "17": "IV-B", "19": "BARMM" };
let inserted = 0;
for (const lead of regionCandidates) {
  if (!lead.regionPsgc) continue;
  const regionCode = regionCodes[lead.regionPsgc];
  if (!regionCode) continue;
  const [species] = await sql`SELECT id FROM "Species" WHERE slug=${lead.speciesSlug} LIMIT 1`;
  const [region] = await sql`SELECT id FROM "Region" WHERE code=${regionCode} LIMIT 1`;
  if (!species || !region) continue;
  const sourceSlug = `flora-${lead.speciesSlug}-${regionCode.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const [source] = await sql`
    INSERT INTO "Source" (slug,title,organization,year,"sourceType",tier,url,verification,note,"createdAt","updatedAt")
    VALUES (${sourceSlug},${lead.sourceTitle},'Co’s Digital Flora of the Philippines',2026,'DATABASE'::"SourceType",'MEDIUM'::"ReliabilityTier",${lead.sourceUrl},'PENDING'::"Verification",${lead.summary},now(),now())
    ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, url=EXCLUDED.url, note=EXCLUDED.note, "updatedAt"=now()
    RETURNING id
  `;
  await sql`INSERT INTO "SpeciesSource" ("speciesId","sourceId",note) VALUES (${species.id},${source.id},'Candidate regional range; needs verification.') ON CONFLICT DO NOTHING`;
  const [exists] = await sql`SELECT id FROM "DistributionRecord" WHERE "speciesId"=${species.id} AND "regionId"=${region.id} AND "sourceId"=${source.id} LIMIT 1`;
  if (!exists) {
    await sql`INSERT INTO "DistributionRecord" ("speciesId","regionId","rangeStatus","recordType",precision,verification,note,"sourceId","createdAt","updatedAt") VALUES (${species.id},${region.id},'UNKNOWN'::"RangeStatus",'LITERATURE'::"RecordType",'REGION'::"Precision",'PENDING'::"Verification",${lead.summary},${source.id},now(),now())`;
    inserted += 1;
  }
}
console.log(`Added ${inserted} candidate GeoScan region records; all are PENDING and source-linked.`);

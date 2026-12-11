import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const requiredColumns: Record<string, string[]> = {
  Category: ["slug"],
  Family: ["name"],
  Species: ["slug", "commonName", "scientificName", "genus", "epithet", "kingdom", "familyId", "categoryId", "description", "ecologyNote", "originNote", "verification", "updatedAt"],
  SpeciesSource: ["speciesId", "sourceId"],
  DistributionRecord: ["speciesId", "regionId", "rangeStatus", "recordType", "precision", "verification", "note", "sourceId", "updatedAt"],
  Image: ["speciesId", "url", "caption", "creator", "licenseName", "licenseUrl", "sourceUrl", "displayAllowed", "verification"],
  ResearchReview: ["targetType", "targetId", "reviewerId", "status", "note"],
};

export async function GET() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return NextResponse.json({ status: "degraded", database: "not_configured" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const sql = neon(connectionString);
    const columns = await sql`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name IN ('Category', 'Family', 'Species', 'SpeciesSource', 'DistributionRecord', 'Image', 'ResearchReview')
    ` as Array<{ table_name: string; column_name: string }>;
    const present = new Set(columns.map((column) => `${column.table_name}.${column.column_name}`));
    const missingColumns = Object.entries(requiredColumns).flatMap(([table, names]) => names.filter((name) => !present.has(`${table}.${name}`)).map((name) => `${table}.${name}`));
    if (missingColumns.length) {
      return NextResponse.json({ status: "degraded", database: "connected", schema: "incomplete", missingColumns }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ status: "ok", database: "connected", schema: "compatible" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ status: "degraded", database: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}


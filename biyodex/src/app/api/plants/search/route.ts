import { NextResponse } from "next/server";
import { getPlantRecords } from "@/lib/biodiversity";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.slice(0, 100) ?? "";
  const plants = await getPlantRecords(query);
  return NextResponse.json({ plants: plants.slice(0, 30) }, { headers: { "Cache-Control": "no-store" } });
}

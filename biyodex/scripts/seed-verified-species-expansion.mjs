import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const familyPages = {
  Rutaceae: "https://www.philippineplants.org/Families/Rutaceae.html",
  Anacardiaceae: "https://www.philippineplants.org/Families/Anacardiaceae.html",
  Annonaceae: "https://www.philippineplants.org/Families/Annonaceae.html",
  Rubiaceae: "https://www.philippineplants.org/Families/Rubiaceae.html",
  Nepenthaceae: "https://www.philippineplants.org/Families/Nepenthaceae.html",
  Euphorbiaceae: "https://www.philippineplants.org/Families/Euphorbiaceae.html",
  Acanthaceae: "https://www.philippineplants.org/Families/Acanthaceae.html",
  Rafflesiaceae: "https://www.philippineplants.org/Families/Rafflesiaceae.html",
  Dipterocarpaceae: "https://www.philippineplants.org/Families/Dipterocarpaceae.html",
};

const records = [
  ["lunasia-amara", "Lunasia amara", "Lunasia amara Blanco", "Rutaceae", "NATIVE", "A native Philippine tree recorded across many islands and provinces.", "The flora account gives an elevation range of 0–900 m; it does not specify habitat in the species entry.", "The source lists the species as native and Least Concern (IUCN 3.1)."],
  ["dracontomelon-dao", "Dao", "Dracontomelon dao (Blanco) Merr. & Rolfe", "Anacardiaceae", "NATIVE", "A native forest tree recorded across Luzon, the Visayas, Mindanao, and nearby Philippine islands.", "Reported from primary and secondary forests, commonly in high-rainfall areas; 0–500 m, with records up to 1,840 m.", "The source lists Least Concern (IUCN 3.1) and Other Threatened Species under DENR DAO 2017-11."],
  ["goniothalamus-amuyon", "Amuyon", "Goniothalamus amuyon (Blanco) Merr.", "Annonaceae", "NATIVE", "A native forest tree recorded in the Philippines and Taiwan.", "Forests at low and medium elevations, about 50–1,372 m.", "The source lists Vulnerable (IUCN 3.1)."],
  ["greeniopsis-euphlebia", "Greeniopsis euphlebia", "Greeniopsis euphlebia Merr.", "Rubiaceae", "NATIVE", "A Philippine-endemic forest plant recorded on Dinagat, Bucas Grande, Samar, and parts of Mindanao.", "Lowland open forests, about 75–400 m.", "The source lists Vulnerable (IUCN 3.1) and Critically Endangered under DENR DAO 2017-11."],
  ["nepenthes-truncata", "Nepenthes truncata", "Nepenthes truncata Macfarl.", "Nepenthaceae", "NATIVE", "A Philippine-endemic tropical pitcher plant recorded from Dinagat, Leyte, and Mindanao.", "Wet forests, ridges, exposed rock cliffs among tall grasses, and ultramafic sites in Surigao del Norte; 0–1,500 m.", "The source lists Endangered (IUCN 3.1) and Endangered under DENR DAO 2017-11. Wild plants should not be collected."],
  ["euphorbia-hirta", "Euphorbia hirta", "Euphorbia hirta L.", "Euphorbiaceae", "NATURALIZED", "A pantropical species native to the Americas and naturalized throughout the Philippines.", "Waste places and open grasslands, where it is usually abundant.", "The source classifies it as naturalized in the Philippines; it does not provide a conservation assessment."],
  ["andrographis-paniculata", "Andrographis paniculata", "Andrographis paniculata (Burm.f.) Nees", "Acanthaceae", "NATURALIZED", "An Asian species recorded as naturalized in Philippine provinces and islands; it is not native to the Philippines.", "The source gives an elevation range of 0–650 m and does not specify a habitat type.", "The source classifies it as naturalized in the Philippines; it does not provide a conservation assessment."],
  ["rafflesia-speciosa", "Rafflesia speciosa", "Rafflesia speciosa Barcelona & Fernando", "Rafflesiaceae", "NATIVE", "A Philippine-endemic parasitic flowering plant recorded from Panay and Negros, including its type locality in Sibalom Natural Park, Antique.", "The source gives a reported elevation range of 190–1,090 m; it does not characterize the full habitat range.", "The source reports Endangered (Malabrigo et al. 2023) and Endangered under DENR DAO 2017-11. Wild plants should not be collected."],
  ["goniothalamus-catanduanensis", "Goniothalamus catanduanensis", "Goniothalamus catanduanensis Quisumb.", "Annonaceae", "NATIVE", "A Philippine-endemic forest tree recorded from Catanduanes and Camarines Sur.", "Along streams and forested slopes, up to about 900 m.", "The source lists Endangered (IUCN 3.1) and Other Threatened Species under DENR DAO 2017-11."],
  ["hopea-philippinensis", "Guisok-guisok", "Hopea philippinensis Dyer", "Dipterocarpaceae", "NATIVE", "A Philippine-endemic dipterocarp tree recorded across several islands, including Luzon, Biliran, Bohol, Leyte, Samar, and Mindanao.", "Primary evergreen forests on hills in aseasonal areas, about 0–500 m.", "The source lists Endangered (IUCN 3.1) and Critically Endangered under DENR DAO 2017-11."],
];

async function ensureSource(family) {
  const slug = `cos-flora-${family.toLowerCase()}`;
  const title = `${family} — Co's Digital Flora of the Philippines`;
  const url = familyPages[family];
  const [existing] = await sql`SELECT id FROM "Source" WHERE slug=${slug} LIMIT 1`;
  if (existing) {
    await sql`UPDATE "Source" SET title=${title},organization='Co’s Digital Flora of the Philippines',"sourceType"='DATABASE'::"SourceType",tier='HIGH'::"ReliabilityTier",url=${url},verification='VERIFIED'::"Verification",note='Family account directly checked for accepted name, Philippine range, ecology, and any conservation information shown.',"updatedAt"=now() WHERE id=${existing.id}`;
    return existing.id;
  }
  const [created] = await sql`INSERT INTO "Source" (slug,title,organization,"sourceType",tier,url,verification,note,"createdAt","updatedAt") VALUES (${slug},${title},'Co’s Digital Flora of the Philippines','DATABASE'::"SourceType",'HIGH'::"ReliabilityTier",${url},'VERIFIED'::"Verification",'Family account directly checked for accepted name, Philippine range, ecology, and any conservation information shown.',now(),now()) RETURNING id`;
  return created.id;
}

const [category] = await sql`SELECT id FROM "Category" WHERE slug='plant-species' LIMIT 1`;
if (!category) throw new Error('The plant-species category is missing.');
const sourceIds = {};
for (const family of Object.keys(familyPages)) sourceIds[family] = await ensureSource(family);

for (const [slug,name,scientific,family,origin,description,ecology,status] of records) {
  let [familyRow] = await sql`SELECT id FROM "Family" WHERE lower(name)=lower(${family}) LIMIT 1`;
  if (!familyRow) [familyRow] = await sql`INSERT INTO "Family" (name) VALUES (${family}) RETURNING id`;
  const [existing] = await sql`SELECT id FROM "Species" WHERE slug=${slug} LIMIT 1`;
  const words = scientific.replaceAll(/[.,]/g, '').split(/\s+/);
  const taxonomyNote = `Accepted taxon, Philippine distribution, and ecology were checked against Co's Digital Flora family account. Conservation note: ${status}`;
  let speciesId;
  if (existing) {
    speciesId = existing.id;
    await sql`UPDATE "Species" SET "commonName"=${name},"scientificName"=${scientific},genus=${words[0]},epithet=${words.slice(1).join(' ')},kingdom='PLANTAE'::"Kingdom","familyId"=${familyRow.id},"categoryId"=${category.id},description=${description},"ecologyNote"=${ecology},"originStatus"=${origin}::"OriginStatus","originNote"=${status},"taxonomyStatus"='SETTLED'::"TaxonomyStatus","taxonomyNote"=${taxonomyNote},verification='VERIFIED'::"Verification","lastReviewedAt"=now(),"updatedAt"=now() WHERE id=${speciesId}`;
  } else {
    const [created] = await sql`INSERT INTO "Species" (slug,"commonName","scientificName",genus,epithet,kingdom,"familyId","categoryId",description,"ecologyNote","originStatus","originNote","taxonomyStatus","taxonomyNote",verification,"lastReviewedAt","createdAt","updatedAt") VALUES (${slug},${name},${scientific},${words[0]},${words.slice(1).join(' ')},'PLANTAE'::"Kingdom",${familyRow.id},${category.id},${description},${ecology},${origin}::"OriginStatus",${status},'SETTLED'::"TaxonomyStatus",${taxonomyNote},'VERIFIED'::"Verification",now(),now(),now()) RETURNING id`;
    speciesId = created.id;
  }
  const sourceNote = `This citation supports the accepted taxon, distribution and ecological summary for ${scientific}. ${status}`;
  await sql`INSERT INTO "SpeciesSource" ("speciesId","sourceId",note) VALUES (${speciesId},${sourceIds[family]},${sourceNote}) ON CONFLICT DO NOTHING`;
}

const [totals] = await sql`SELECT count(*)::int AS "totalSpecies",count(*) FILTER (WHERE kingdom='PLANTAE')::int AS plants,count(*) FILTER (WHERE kingdom='ANIMALIA')::int AS animals,count(*) FILTER (WHERE verification='VERIFIED')::int AS "verifiedSpecies" FROM "Species"`;
console.log(JSON.stringify({speciesAddedOrUpdated:records.length,totals},null,2));


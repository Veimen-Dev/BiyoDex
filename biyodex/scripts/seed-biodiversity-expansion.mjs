import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

const sources = [
  { slug: "kew-powo", title: "Plants of the World Online (POWO)", organization: "Royal Botanic Gardens, Kew", type: "DATABASE", url: "https://powo.science.kew.org/", tier: "HIGH" },
  { slug: "philippine-eagle-foundation-biology", title: "Philippine Eagle Biology", organization: "Philippine Eagle Foundation", type: "WEB_PAGE", url: "https://www.philippineeagle.org/biology/", tier: "MEDIUM" },
  { slug: "denr-tamaraw-research", title: "Tamaraw meta-population research", organization: "Department of Environment and Natural Resources", type: "GOVERNMENT_DOCUMENT", url: "https://faspselib.denr.gov.ph/Materials/Detail/8c2d9199-189d-4da7-a208-1a0f89cd5d77", tier: "HIGH" },
  { slug: "smithsonian-philippine-crocodile", title: "Philippine Crocodile", organization: "Smithsonian National Zoo", type: "WEB_PAGE", url: "https://nationalzoo.si.edu/animals/philippine-crocodile", tier: "MEDIUM" },
  { slug: "pangolin-specialist-group-palawan", title: "Philippine Pangolin", organization: "IUCN SSC Pangolin Specialist Group", type: "WEB_PAGE", url: "https://pangolinsg.org/portfolio/philippine-pangolin/", tier: "HIGH" },
  { slug: "iucn-wpsg-visayan-warty-pig", title: "Visayan Warty Pig", organization: "IUCN SSC Wild Pig Specialist Group", type: "WEB_PAGE", url: "https://www.iucn-wpsg.org/visayan-warty-pig", tier: "HIGH" },
];

const plants = [
  { slug: "jade-vine", name: "Jade vine", scientific: "Strongylodon macrobotrys", family: "Fabaceae", description: "A Philippine woody climbing vine known for its distinctive turquoise flower clusters.", habitat: "A tropical forest liana associated with humid forest habitats. Regional ecology and population records need local review.", origin: "Native range includes the Philippines; exact regional occurrences need verification.", regions: [7, 8] },
  { slug: "philippine-teak", name: "Philippine teak", scientific: "Tectona philippinensis", family: "Lamiaceae", description: "A Philippine teak tree endemic to the islands of Luzon and Mindoro.", habitat: "Occurs in tropical forest settings; site-level habitat and current populations should be checked against field and herbarium records.", origin: "Endemic to the Philippines; regional records need verification.", regions: [] },
  { slug: "waling-waling", name: "Waling-waling", scientific: "Vanda sanderiana", family: "Orchidaceae", description: "A large-flowered orchid native to Mindanao, widely known as waling-waling.", habitat: "An epiphytic orchid of wet tropical environments. Specific host trees, elevation, and current sites need local review.", origin: "Native to the Philippines; regional records need verification.", regions: [] },
  { slug: "cebu-cinnamon", name: "Cebu cinnamon", scientific: "Cinnamomum cebuense", family: "Lauraceae", description: "A tree species described from Cebu and known from a restricted Philippine range.", habitat: "Tropical moist forest; surviving habitat and precise locations require current field verification.", origin: "Native to Cebu, Philippines.", regions: [10] },
  { slug: "yakal", name: "Yakal", scientific: "Shorea astylosa", family: "Dipterocarpaceae", description: "A Philippine dipterocarp tree valued for its timber and native forest role.", habitat: "A tropical forest tree. Local distribution, forest type, and current status should be confirmed with Philippine records.", origin: "Native to the Philippines; regional records need verification.", regions: [] },
  { slug: "palawan-pitcher-plant", name: "Palawan pitcher plant", scientific: "Nepenthes attenboroughii", family: "Nepenthaceae", description: "A pitcher plant described from the highlands of central Palawan.", habitat: "A tropical montane species associated with high-elevation ultramafic environments; exact extent and ecology need expert review.", origin: "Native to Palawan, Philippines.", regions: [7] },
  { slug: "alocasia-sanderiana", name: "Kris plant", scientific: "Alocasia sanderiana", family: "Araceae", description: "A distinctive aroid native to Mindanao, with strongly contrasting leaf margins and veins.", habitat: "Reported from humid forest and ravine settings. Precise elevation and current occurrences need verification.", origin: "Native to Mindanao, Philippines; regional records need verification.", regions: [] },
  { slug: "narra", name: "Narra", scientific: "Pterocarpus indicus", family: "Fabaceae", description: "A tropical tree whose native range includes the Philippines; it is the country’s national tree.", habitat: "Occurs in tropical seasonal environments and is also widely planted. Distinguish planted trees from natural populations in local records.", origin: "Native range includes the Philippines; local native versus planted occurrences need verification.", regions: [] },
  { slug: "grey-mangrove", name: "Grey mangrove", scientific: "Avicennia marina", family: "Acanthaceae", description: "A widespread Indo-Pacific mangrove tree occurring in the Philippines.", habitat: "Coastal intertidal wetlands, estuaries, and mangrove forests. Philippine regional occurrences need verification.", origin: "Native range includes the Philippines; regional records need verification.", regions: [] },
  { slug: "bakawan-lalaki", name: "Bakawan lalaki", scientific: "Rhizophora apiculata", family: "Rhizophoraceae", description: "A mangrove tree native across parts of tropical Asia and the western Pacific, including the Philippines.", habitat: "Tropical mangrove forests and sheltered intertidal shorelines. Regional Philippine records need verification.", origin: "Native range includes the Philippines; regional records need verification.", regions: [] },
];

const animals = [
  { slug: "philippine-eagle", name: "Philippine eagle", scientific: "Pithecophaga jefferyi", family: "Accipitridae", category: "Bird", source: "philippine-eagle-foundation-biology", description: "A large forest raptor endemic to the Philippines.", habitat: "Uses forest habitats, including some degraded forest; breeding and population locations require current conservation review.", origin: "Endemic to the Philippines.", regions: [] },
  { slug: "tamaraw", name: "Tamaraw", scientific: "Bubalus mindorensis", family: "Bovidae", category: "Mammal", source: "denr-tamaraw-research", description: "A wild dwarf buffalo endemic to Mindoro.", habitat: "Forest and grassland mosaics on Mindoro; Mts. Iglit-Baco is a key conservation landscape. Current distribution needs review.", origin: "Endemic to Mindoro, Philippines.", regions: [7] },
  { slug: "philippine-crocodile", name: "Philippine crocodile", scientific: "Crocodylus mindorensis", family: "Crocodylidae", category: "Reptile", source: "smithsonian-philippine-crocodile", description: "A freshwater crocodile endemic to the Philippines.", habitat: "Freshwater rivers, ponds, marshes, and associated wetlands. Surviving populations are localized and require conservation-grade mapping.", origin: "Endemic to the Philippines.", regions: [] },
  { slug: "palawan-pangolin", name: "Palawan pangolin", scientific: "Manis culionensis", family: "Manidae", category: "Mammal", source: "pangolin-specialist-group-palawan", description: "A pangolin associated with the Palawan faunal region; taxonomy and distribution boundaries merit specialist review.", habitat: "Forest and other wooded habitats in the Palawan faunal region. Precise records are sensitive and should not be publicly mapped at locality scale.", origin: "Reported from the Palawan faunal region; range and taxonomic details need verification.", regions: [7] },
  { slug: "visayan-warty-pig", name: "Visayan warty pig", scientific: "Sus cebifrons", family: "Suidae", category: "Mammal", source: "iucn-wpsg-visayan-warty-pig", description: "A wild pig endemic to the Visayan islands, with remnant range reports from Negros and Panay.", habitat: "Forest and regenerating woodland; habitat loss and fragmentation are major concerns. Island-level records need current review.", origin: "Endemic to the Philippines; source-reported range includes Negros and Panay.", regions: [9, 10] },
];

async function ensureCategory(slug, name, kingdom) {
  const [row] = await sql`SELECT id FROM "Category" WHERE slug=${slug} LIMIT 1`;
  if (row) return row.id;
  const [created] = await sql`INSERT INTO "Category" (slug,name,kingdom) VALUES (${slug},${name},${kingdom}::"Kingdom") RETURNING id`;
  return created.id;
}

async function ensureSource(source) {
  const [row] = await sql`SELECT id FROM "Source" WHERE slug=${source.slug} LIMIT 1`;
  if (row) return row.id;
  const [created] = await sql`INSERT INTO "Source" (slug,title,organization,"sourceType",tier,url,verification,"createdAt","updatedAt") VALUES (${source.slug},${source.title},${source.organization},${source.type}::"SourceType",${source.tier}::"ReliabilityTier",${source.url},'PENDING'::"Verification",now(),now()) RETURNING id`;
  return created.id;
}

async function ensureSpecies(item, categoryId, kingdom, sourceId) {
  let [family] = await sql`SELECT id FROM "Family" WHERE lower(name)=lower(${item.family}) LIMIT 1`;
  if (!family) [family] = await sql`INSERT INTO "Family" (name) VALUES (${item.family}) RETURNING id`;
  const names = item.scientific.split(" ");
  let [species] = await sql`SELECT id FROM "Species" WHERE slug=${item.slug} LIMIT 1`;
  if (!species) {
    [species] = await sql`INSERT INTO "Species" (slug,"commonName","scientificName",genus,epithet,kingdom,"familyId","categoryId",description,"ecologyNote","originStatus","originNote","taxonomyStatus",verification,"createdAt","updatedAt") VALUES (${item.slug},${item.name},${item.scientific},${names[0]},${names.slice(1).join(" ")},${kingdom}::"Kingdom",${family.id},${categoryId},${item.description},${item.habitat},'NATIVE'::"OriginStatus",${item.origin},'PENDING'::"TaxonomyStatus",'PENDING'::"Verification",now(),now()) RETURNING id`;
  } else {
    await sql`UPDATE "Species" SET "commonName"=${item.name},"scientificName"=${item.scientific},genus=${names[0]},epithet=${names.slice(1).join(" ")},kingdom=${kingdom}::"Kingdom","familyId"=${family.id},"categoryId"=${categoryId},description=${item.description},"ecologyNote"=${item.habitat},"originStatus"='NATIVE'::"OriginStatus","originNote"=${item.origin},"taxonomyStatus"='PENDING'::"TaxonomyStatus",verification='PENDING'::"Verification","updatedAt"=now() WHERE id=${species.id}`;
  }
  if (sourceId) await sql`INSERT INTO "SpeciesSource" ("speciesId","sourceId",note) VALUES (${species.id},${sourceId},'Reference link captured; species-level facts and Philippine distribution still require independent review.') ON CONFLICT DO NOTHING`;
  for (const regionId of item.regions ?? []) {
    const note = "Candidate region inferred from the linked source’s island/range statement; needs verification before treated as a confirmed regional record.";
    const [has] = await sql`SELECT id FROM "DistributionRecord" WHERE "speciesId"=${species.id} AND "regionId"=${regionId} AND "sourceId"=${sourceId} LIMIT 1`;
    if (!has) await sql`INSERT INTO "DistributionRecord" ("speciesId","regionId","rangeStatus","recordType",precision,verification,note,"sourceId","createdAt","updatedAt") VALUES (${species.id},${regionId},'UNKNOWN'::"RangeStatus",'LITERATURE'::"RecordType",'REGION'::"Precision",'PENDING'::"Verification",${note},${sourceId},now(),now())`;
  }
}

const sourceIds = {};
for (const source of sources) sourceIds[source.slug] = await ensureSource(source);
const powoId = sourceIds["kew-powo"];
const plantCategoryId = await ensureCategory("plant-species", "Plant species", "PLANTAE");
const categories = {
  Bird: await ensureCategory("bird", "Bird", "ANIMALIA"),
  Mammal: await ensureCategory("mammal", "Mammal", "ANIMALIA"),
  Reptile: await ensureCategory("reptile", "Reptile", "ANIMALIA"),
};

for (const plant of plants) await ensureSpecies(plant, plantCategoryId, "PLANTAE", powoId);
for (const animal of animals) await ensureSpecies(animal, categories[animal.category], "ANIMALIA", sourceIds[animal.source]);

const [summary] = await sql`SELECT count(*)::int AS species, count(*) FILTER (WHERE s.kingdom='PLANTAE')::int AS plants, count(*) FILTER (WHERE s.kingdom='ANIMALIA')::int AS animals, count(*) FILTER (WHERE mp."dohEndorsed")::int AS medicinal FROM "Species" s LEFT JOIN "MedicinalProfile" mp ON mp."speciesId"=s.id`;
console.log(`Seeded/updated ten plants and five animals. Species total: ${summary.species}; plant records: ${summary.plants}; DOH medicinal HerbDex records: ${summary.medicinal}; animal records: ${summary.animals}. All new records remain PENDING.`);

import type { FarmLead } from "@/features/geoscan/farm-leads";

const flora = "https://www.philippineplants.org/Families/";
const candidate = (id: string, speciesSlug: string, regionPsgc: string, evidence: string, family: string): FarmLead => ({
  id,
  speciesSlug,
  regionPsgc,
  kind: "Published flora regional distribution",
  summary: `${evidence} The regional plant association is sourced, but this is a candidate administrative-region match from province-level flora records, not a georeferenced specimen or confirmed current population; needs verification.`,
  sourceTitle: `Co’s Digital Flora of the Philippines · ${family}`,
  sourceUrl: `${flora}${family}.html`,
  sourceDate: "Accessed 2026",
  status: "NEEDS VERIFICATION",
});

export const regionCandidates: FarmLead[] = [
  candidate("cand-akapulko-calabarzon", "akapulko", "04A", "The flora lists Batangas among provinces with records and reports the species throughout the Philippines in settled areas; exact province-record links need verification.", "Fabaceae"),
  candidate("cand-ampalaya-mimaropa", "ampalaya", "17", "The flora lists Mindoro and Palawan records and reports cultivation and naturalization throughout the Philippines.", "Cucurbitaceae"),
  candidate("cand-bawang-cordillera", "bawang", "14", "The flora classifies garlic as cultivated and not naturalized; this candidate must not be read as a wild occurrence.", "Amaryllidaceae"),
  candidate("cand-bayabas-eastern-visayas", "bayabas", "08", "The flora describes guava as naturalized throughout the Philippines and lists Homonhon; current island-to-region coding needs review.", "Myrtaceae"),
  candidate("cand-lagundi-western-visayas", "lagundi", "06", "The modern Philippine flora separates several taxa historically called V. negundo; published distribution includes Panay, but taxon identity needs specialist review.", "Lamiaceae"),
  candidate("cand-niyog-niyogan-bicol", "niyog-niyogan", "05", "The flora lists Albay, Camarines Sur, and Sorsogon records and describes the vine as widespread in Philippine thickets.", "Combretaceae"),
  candidate("cand-sambong-eastern-visayas", "sambong", "08", "The flora lists Leyte and Samar among Philippine records and describes the species as common in open grasslands and thickets.", "Asteraceae"),
  candidate("cand-tsaang-gubat-central-luzon", "tsaang-gubat", "03", "The flora lists Bataan, Bulacan, Zambales, and Pangasinan; provincial coverage does not prove occurrence in every part of each administrative region.", "Ehretiaceae"),
  candidate("cand-ulasimang-bato-central-luzon", "ulasimang-bato", "03", "A digitized 1940 herbarium specimen records Peperomia pellucida at Gerona, Tarlac, Central Luzon; it is a historical locality lead requiring current confirmation.", "Piperaceae"),
  candidate("cand-yerba-buena-calabarzon", "yerba-buena", "04A", "The Philippine medicinal literature uses conflicting species names for yerba buena; the display location derives from medicinal-plant cultivation leads and taxonomic identity requires verification.", "Lamiaceae"),
];

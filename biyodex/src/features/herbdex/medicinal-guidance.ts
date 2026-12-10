const pitahc = "https://pitahc.gov.ph/herbs-directory/";

export type MedicinalGuidance = {
  use: string;
  preparation: string[];
  doseNote: string;
  safety?: string;
  source: string;
  sourceUrl: string;
};

/** Source-specific educational summaries of PITAHC's public herb directory.
 * These are not prescriptions, and the leaf/seed preparations are not interchangeable
 * with standardized or registered products.
 */
export const medicinalGuidance: Record<string, MedicinalGuidance> = {
  akapulko: {
    use: "PITAHC describes topical use for ringworm and other superficial fungal skin infections.",
    preparation: ["Grind fresh leaves and apply the extract to the affected skin twice daily, for up to three weeks, following PITAHC's instructions."],
    doseNote: "This is a topical traditional preparation, not an oral dose. PITAHC also describes a leaf decoction wash; ask a health professional before use, especially if irritation or allergy occurs.",
    source: "PITAHC Directory of Herbs — Akapulko",
    sourceUrl: pitahc,
  },
  ampalaya: {
    use: "PITAHC describes ampalaya leaves as a clinician-guided adjunct for blood sugar management.",
    preparation: ["PITAHC says a health professional may advise one cup of Makiling-variety leaves twice daily as food, or a sprout decoction: boil two cups of sprouts in two glasses of water until half remains; the source describes one-third of the decoction three times daily, 30 minutes before meals."],
    doseNote: "This is not a substitute for diabetes treatment. The source directs readers to seek formal diagnosis and medical advice; combining it with glucose-lowering medicines may require clinician supervision.",
    safety: "Do not change prescribed diabetes medicine based on this traditional-use summary.",
    source: "PITAHC Directory of Herbs — Ampalaya",
    sourceUrl: pitahc,
  },
  bawang: {
    use: "PITAHC describes garlic as a clinician-guided dietary adjunct for high blood cholesterol; the directory also lists clinical use for hyperlipidemia, hypertension, and arteriosclerosis.",
    preparation: ["PITAHC says a health professional may advise garlic with meals, prepared soaked in vinegar, sterilized, grilled, or lightly fried."],
    doseNote: "The directory gives an example of 2–3 garlic bulbs three times daily, but this is not a standardized medicine dose and should not be used as self-dosing advice. Ask a clinician or pharmacist before medicinal amounts, particularly with blood-thinning or blood-pressure medicines.",
    safety: "PITAHC lists possible vomiting, heartburn, diarrhea, allergy, contact dermatitis, and asthma. It explicitly says garlic is not treatment for snake or dog bites; seek emergency care.",
    source: "PITAHC Directory of Herbs — Bawang",
    sourceUrl: pitahc,
  },
  bayabas: {
    use: "PITAHC describes external leaf preparations for skin washing and a cooled leaf infusion as a gargle for swollen gums.",
    preparation: ["For skin washing, the directory describes boiling one or two handfuls of leafy tops in water, cooling it to lukewarm, then washing the area twice daily.", "For swollen gums, it describes boiling one handful of leafy tops, cooling the water, and gargling twice daily."],
    doseNote: "These are external preparations, not an oral medicinal dose. Seek medical care for fever, worsening redness, persistent symptoms, or infected wounds.",
    source: "PITAHC Directory of Herbs — Bayabas",
    sourceUrl: pitahc,
  },
  lagundi: {
    use: "PITAHC describes lagundi leaf preparations for cough and lists antitussive use in the Philippine setting.",
    preparation: ["The directory describes boiling crushed fresh leaves in two cups of water until one cup remains, uncovered after boiling begins."],
    doseNote: "For the fresh-leaf decoction, PITAHC lists 1½ tablespoons of crushed leaves for ages 2–6, 3 tablespoons for ages 7–12, and 6 tablespoons for age 13 and older. These are not equivalent to a syrup or tablet dose. Use a standardized product only according to its current package directions or a health professional's advice.",
    safety: "The current source says to consult a health professional for diagnosis and proper advice; it is not a substitute for evaluation of breathing difficulty or persistent cough.",
    source: "PITAHC Directory of Herbs — Lagundi",
    sourceUrl: pitahc,
  },
  "niyog-niyogan": {
    use: "PITAHC describes mature seeds for intestinal worms, with a health professional's advice.",
    preparation: ["The directory describes chewing seeds from withered fruit and drinking water afterward. It lists 4–5 seeds for ages 4–6, 6–7 seeds for ages 7–12, and 8–10 seeds for ages 13 and older; it says not to exceed its stated count."],
    doseNote: "These are source-reported traditional-use amounts, not a clinician-validated individualized dose. Confirm diagnosis and safe use with a physician or pharmacist before using this seed preparation, especially for children.",
    safety: "PITAHC lists nausea, hiccups, stomach ache, and diarrhea after overeating seeds. Do not use the seed count as unsupervised dosing, especially for children.",
    source: "PITAHC Directory of Herbs — Niyog-niyogan",
    sourceUrl: pitahc,
  },
  sambong: {
    use: "PITAHC describes sambong as a clinician-guided preparation for kidney stones and lists diuretic and antiuricemic clinical use in the Philippine setting.",
    preparation: ["The directory describes boiling minced fresh leaves in two glasses of water until half remains, cooling and straining it, then dividing the preparation into three portions."],
    doseNote: "PITAHC lists 3 tablespoons of minced fresh leaves for ages 7–12 and 6 tablespoons for age 13 and older; the prepared liquid is divided into three portions. Kidney-stone symptoms need medical diagnosis; do not treat a suspected kidney infection with sambong.",
    safety: "Use only after consulting a health center or clinician, as PITAHC directs.",
    source: "PITAHC Directory of Herbs — Sambong",
    sourceUrl: pitahc,
  },
  "tsaang-gubat": {
    use: "PITAHC describes tsaang-gubat for stomach pain and lists antispasmodic use in the Philippine setting.",
    preparation: ["The directory describes boiling chopped fresh leaves in one glass of water until half remains, uncovered after boiling begins; cool and strain before use."],
    doseNote: "PITAHC lists 1½ tablespoons of chopped leaves for ages 7–12 and 3 tablespoons for age 13 and older; it says not to use this preparation below age 7. Persistent stomach pain should be assessed by a clinician.",
    source: "PITAHC Directory of Herbs — Tsaang-gubat",
    sourceUrl: pitahc,
  },
  "ulasimang-bato": {
    use: "PITAHC describes leafy tops as a food-based adjunct for uric-acid control, after diagnosis and medical advice.",
    preparation: ["The directory describes eating the leafy tops as salad or preparing a decoction. Its stated volume for the plant material is internally inconsistent, so that amount is not repeated here."],
    doseNote: "No consistent exact preparation amount is available from the cited page. Ask a clinician before using it for gout; do not stop prescribed urate-lowering treatment.",
    source: "PITAHC Directory of Herbs — Ulasimang bato",
    sourceUrl: pitahc,
  },
  "yerba-buena": {
    use: "PITAHC describes yerba buena preparations for toothache and topical leaf use for headache.",
    preparation: ["For toothache, the directory describes boiling ground fresh leaves in two glasses of water until half remains, cooling and straining it, then dividing the liquid into two portions. It describes the second portion after 3–4 hours if pain persists.", "For headache, PITAHC describes crushing or compressing fresh leaves and massaging the extract onto the forehead and top of the head."],
    doseNote: "PITAHC lists 3 tablespoons of minced leaves for ages 7–12 and 6 tablespoons for age 13 and older, divided into two portions. Persistent toothache or headache needs clinical evaluation; the plant name has a taxonomic conflict in this database profile.",
    source: "PITAHC Directory of Herbs — Yerba buena",
    sourceUrl: pitahc,
  },
};

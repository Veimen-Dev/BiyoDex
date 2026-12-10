export type RegionDefinition = {
  mapCode: number;
  psgcCode: string;
  name: string;
  shortName: string;
  islandGroup: "Luzon" | "Visayas" | "Mindanao";
  databaseNames: string[];
};

export const regions: RegionDefinition[] = [
  { mapCode: 100000000, psgcCode: "01", name: "Ilocos Region", shortName: "Region I", islandGroup: "Luzon", databaseNames: ["Ilocos Region"] },
  { mapCode: 200000000, psgcCode: "02", name: "Cagayan Valley", shortName: "Region II", islandGroup: "Luzon", databaseNames: ["Cagayan Valley"] },
  { mapCode: 300000000, psgcCode: "03", name: "Central Luzon", shortName: "Region III", islandGroup: "Luzon", databaseNames: ["Central Luzon"] },
  { mapCode: 400000000, psgcCode: "04A", name: "CALABARZON", shortName: "Region IV-A", islandGroup: "Luzon", databaseNames: ["CALABARZON", "Region IV-A"] },
  { mapCode: 500000000, psgcCode: "05", name: "Bicol Region", shortName: "Region V", islandGroup: "Luzon", databaseNames: ["Bicol Region"] },
  { mapCode: 600000000, psgcCode: "06", name: "Western Visayas", shortName: "Region VI", islandGroup: "Visayas", databaseNames: ["Western Visayas"] },
  { mapCode: 700000000, psgcCode: "07", name: "Central Visayas", shortName: "Region VII", islandGroup: "Visayas", databaseNames: ["Central Visayas"] },
  { mapCode: 800000000, psgcCode: "08", name: "Eastern Visayas", shortName: "Region VIII", islandGroup: "Visayas", databaseNames: ["Eastern Visayas"] },
  { mapCode: 900000000, psgcCode: "09", name: "Zamboanga Peninsula", shortName: "Region IX", islandGroup: "Mindanao", databaseNames: ["Zamboanga Peninsula"] },
  { mapCode: 1000000000, psgcCode: "10", name: "Northern Mindanao", shortName: "Region X", islandGroup: "Mindanao", databaseNames: ["Northern Mindanao"] },
  { mapCode: 1100000000, psgcCode: "11", name: "Davao Region", shortName: "Region XI", islandGroup: "Mindanao", databaseNames: ["Davao Region"] },
  { mapCode: 1200000000, psgcCode: "12", name: "SOCCSKSARGEN", shortName: "Region XII", islandGroup: "Mindanao", databaseNames: ["SOCCSKSARGEN"] },
  { mapCode: 1300000000, psgcCode: "13", name: "National Capital Region", shortName: "NCR", islandGroup: "Luzon", databaseNames: ["National Capital Region", "NCR"] },
  { mapCode: 1400000000, psgcCode: "14", name: "Cordillera Administrative Region", shortName: "CAR", islandGroup: "Luzon", databaseNames: ["Cordillera Administrative Region", "CAR"] },
  { mapCode: 1600000000, psgcCode: "16", name: "Caraga", shortName: "Region XIII", islandGroup: "Mindanao", databaseNames: ["Caraga"] },
  { mapCode: 1700000000, psgcCode: "17", name: "MIMAROPA Region", shortName: "MIMAROPA", islandGroup: "Luzon", databaseNames: ["MIMAROPA", "MIMAROPA Region"] },
  { mapCode: 1800000000, psgcCode: "18", name: "Negros Island Region", shortName: "NIR", islandGroup: "Visayas", databaseNames: ["Negros Island Region", "NIR"] },
  { mapCode: 1900000000, psgcCode: "19", name: "Bangsamoro Autonomous Region in Muslim Mindanao", shortName: "BARMM", islandGroup: "Mindanao", databaseNames: ["Bangsamoro Autonomous Region in Muslim Mindanao", "Bangsamoro Autonomous Region In Muslim Mindanao", "BARMM"] },
];

export function normalizeRegionName(name: string) {
  return name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

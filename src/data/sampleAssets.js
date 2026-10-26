/**
 * Illustrative sample records for the frontend foundation.
 * These are not saved, not connected to a database, and should not be treated as live village data.
 */

export const SAMPLE_NOTICE =
  "This screen uses sample data for demonstration only. Nothing here is saved permanently.";

export const CATEGORIES = [
  { id: "all", label: "All categories" },
  { id: "road", label: "Roads" },
  { id: "water", label: "Water resources" },
  { id: "building", label: "Public buildings" },
  { id: "other", label: "Other assets" },
];

export const STATUSES = [
  { id: "all", label: "All statuses" },
  { id: "good", label: "In good condition" },
  { id: "needs-attention", label: "Needs attention" },
  { id: "under-repair", label: "Under repair" },
];

export const VILLAGES = [
  { id: "all", label: "All villages" },
  { id: "sundarpur", label: "Sundarpur" },
  { id: "kalyanpur", label: "Kalyanpur" },
  { id: "rampur-kalan", label: "Rampur Kalan" },
];

export const sampleAssets = [
  {
    id: "VA-1042",
    name: "Main village road (Sundarpur Bazaar stretch)",
    category: "road",
    village: "sundarpur",
    villageLabel: "Sundarpur",
    status: "needs-attention",
    statusLabel: "Needs attention",
    location: "From panchayat office to weekly market",
    updatedOn: "12 Oct 2026",
    summary: "2.1 km blacktop road with potholes near the market turn.",
    description: "A 2.1 km blacktop road connecting the panchayat office with the weekly market. Residents have reported potholes near the market turn.",
    latitude: 26.8467,
    longitude: 80.9462,
    photo: "",
    mapX: 28,
    mapY: 42,
  },
  {
    id: "VA-1108",
    name: "Community well — Ward 3",
    category: "water",
    village: "sundarpur",
    villageLabel: "Sundarpur",
    status: "good",
    statusLabel: "In good condition",
    location: "Near the banyan tree, Ward 3",
    updatedOn: "8 Oct 2026",
    summary: "Hand-pump well used by about 40 households. Water is currently available.",
    description: "Hand-pump well used by about 40 households. Water is currently available and the pump is in working order.",
    latitude: 26.8514,
    longitude: 80.9518,
    photo: "",
    mapX: 46,
    mapY: 30,
  },
  {
    id: "VA-1180",
    name: "Government primary school",
    category: "building",
    village: "sundarpur",
    villageLabel: "Sundarpur",
    status: "good",
    statusLabel: "In good condition",
    location: "School lane, opposite the playground",
    updatedOn: "20 Sep 2026",
    summary: "Six classrooms, one office, and a drinking-water tap in the yard.",
    description: "Government primary school with six classrooms, one office, and a drinking-water tap in the yard.",
    latitude: 26.8492,
    longitude: 80.9571,
    photo: "",
    mapX: 62,
    mapY: 36,
  },
  {
    id: "VA-1215",
    name: "Village pond (Talab)",
    category: "water",
    village: "kalyanpur",
    villageLabel: "Kalyanpur",
    status: "needs-attention",
    statusLabel: "Needs attention",
    location: "South end of Kalyanpur, beside the temple path",
    updatedOn: "3 Oct 2026",
    summary: "Pond used for cattle and irrigation. Edges need cleaning before monsoon.",
    description: "Village pond used for cattle and irrigation. The edges need cleaning and maintenance.",
    latitude: 26.8621,
    longitude: 80.9724,
    photo: "",
    mapX: 74,
    mapY: 58,
  },
  {
    id: "VA-1260",
    name: "Health sub-centre",
    category: "building",
    village: "kalyanpur",
    villageLabel: "Kalyanpur",
    status: "under-repair",
    statusLabel: "Under repair",
    location: "Main chowk, Kalyanpur",
    updatedOn: "18 Oct 2026",
    summary: "Roof repair is in progress. Outpatient hours are currently limited.",
    description: "Local health sub-centre. Roof repairs are in progress, so outpatient hours are currently limited.",
    latitude: 26.8658,
    longitude: 80.9682,
    photo: "",
    mapX: 68,
    mapY: 48,
  },
  {
    id: "VA-1302",
    name: "Link road to Rampur Kalan fields",
    category: "road",
    village: "rampur-kalan",
    villageLabel: "Rampur Kalan",
    status: "good",
    statusLabel: "In good condition",
    location: "From bus stop to canal road",
    updatedOn: "1 Oct 2026",
    summary: "Recently repaired gravel-to-blacktop stretch of 1.4 km.",
    description: "A 1.4 km link road from the bus stop to the canal road, recently upgraded from gravel to blacktop.",
    latitude: 26.8322,
    longitude: 80.9341,
    photo: "",
    mapX: 38,
    mapY: 68,
  },
  {
    id: "VA-1334",
    name: "Panchayat office",
    category: "building",
    village: "rampur-kalan",
    villageLabel: "Rampur Kalan",
    status: "good",
    statusLabel: "In good condition",
    location: "Village centre, next to the notice board",
    updatedOn: "15 Sep 2026",
    summary: "Public office with a waiting area and a community notice board.",
    description: "Public panchayat office with a waiting area and a community notice board.",
    latitude: 26.8374,
    longitude: 80.9398,
    photo: "",
    mapX: 50,
    mapY: 62,
  },
  {
    id: "VA-1377",
    name: "Street lights on market lane",
    category: "other",
    village: "sundarpur",
    villageLabel: "Sundarpur",
    status: "needs-attention",
    statusLabel: "Needs attention",
    location: "Market lane, 12 poles",
    updatedOn: "22 Oct 2026",
    summary: "Three poles are not working after evening hours.",
    description: "Twelve street light poles cover the market lane. Three poles are currently not working after evening hours.",
    latitude: 26.8533,
    longitude: 80.9486,
    photo: "",
    mapX: 34,
    mapY: 50,
  },
  {
    id: "VA-1410",
    name: "Overhead water tank",
    category: "water",
    village: "rampur-kalan",
    villageLabel: "Rampur Kalan",
    status: "good",
    statusLabel: "In good condition",
    location: "High ground behind the school",
    updatedOn: "5 Oct 2026",
    summary: "Supplies piped water to most houses in Rampur Kalan.",
    description: "Elevated storage tank supplying piped water to most households in Rampur Kalan.",
    latitude: 26.8401,
    longitude: 80.9443,
    photo: "",
    mapX: 56,
    mapY: 72,
  },
  {
    id: "VA-1448",
    name: "Community playground",
    category: "other",
    village: "kalyanpur",
    villageLabel: "Kalyanpur",
    status: "good",
    statusLabel: "In good condition",
    location: "West field, near the anganwadi",
    updatedOn: "28 Sep 2026",
    summary: "Open ground used for sports and village gatherings.",
    description: "Open community ground used for sports, recreation, and village gatherings.",
    latitude: 26.8702,
    longitude: 80.9794,
    photo: "",
    mapX: 80,
    mapY: 40,
  },
].map((asset) => ({ ...asset, coordinateSource: "demo" }));

export function getCategoryLabel(id) {
  return CATEGORIES.find((item) => item.id === id)?.label ?? "Other assets";
}

export function filterAssets(assets, { query, category, village, status }) {
  const needle = query.trim().toLowerCase();

  return assets.filter((asset) => {
    const matchesQuery =
      needle.length === 0 ||
      [asset.name, asset.location, asset.summary, asset.id, asset.villageLabel]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    const matchesCategory = category === "all" || asset.category === category;
    const matchesVillage = village === "all" || asset.village === village;
    const matchesStatus = status === "all" || asset.status === status;
    return matchesQuery && matchesCategory && matchesVillage && matchesStatus;
  });
}

export function getAssetCounts(assets) {
  return {
    total: assets.length,
    road: assets.filter((asset) => asset.category === "road").length,
    water: assets.filter((asset) => asset.category === "water").length,
    building: assets.filter((asset) => asset.category === "building").length,
    other: assets.filter((asset) => asset.category === "other").length,
  };
}

export const CATEGORIES = new Set(["road", "water", "building", "other"]);
export const STATUSES = new Set(["good", "needs-attention", "under-repair"]);
const ASSET_ID = /^VA-[A-Z0-9]{4,10}$/;
const FIELDS = new Set(["name", "category", "description", "village", "villageName", "address", "latitude", "longitude", "status", "photo"]);

export function isAssetId(id) { return typeof id === "string" && ASSET_ID.test(id); }

export function validateAsset(input, { partial = false } = {}) {
  const errors = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return { errors: { body: "Expected a JSON object." } };
  for (const key of Object.keys(input)) if (!FIELDS.has(key)) errors[key] = "This field is not allowed.";
  const required = ["name", "category", "description", "village", "villageName", "address", "latitude", "longitude", "status"];
  if (!partial) for (const key of required) if (!(key in input)) errors[key] = "This field is required.";
  for (const [key, value] of Object.entries(input)) {
    if (!FIELDS.has(key)) continue;
    if (key === "name" && (typeof value !== "string" || value.trim().length < 3 || value.trim().length > 120)) errors[key] = "Must be 3 to 120 characters.";
    if (key === "description" && (typeof value !== "string" || value.trim().length < 10 || value.trim().length > 1000)) errors[key] = "Must be 10 to 1000 characters.";
    if (key === "category" && !CATEGORIES.has(value)) errors[key] = "Choose road, water, building, or other.";
    if (key === "status" && !STATUSES.has(value)) errors[key] = "Choose good, needs-attention, or under-repair.";
    if (["village", "villageName", "address"].includes(key) && (typeof value !== "string" || !value.trim() || value.trim().length > 160)) errors[key] = "Must be a non-empty string of at most 160 characters.";
    if (["latitude", "longitude"].includes(key)) {
      const max = key === "latitude" ? 90 : 180;
      if (typeof value !== "number" || !Number.isFinite(value) || value < -max || value > max) errors[key] = `Must be a number between ${-max} and ${max}.`;
    }
    if (key === "photo" && value !== null && (typeof value !== "string" || value.length > 2048 || !/^https?:\/\//i.test(value))) errors[key] = "Must be an http(s) URL or null.";
  }
  return { errors };
}

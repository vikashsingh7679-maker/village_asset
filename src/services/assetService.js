import { filterAssets, getCategoryLabel, VILLAGES } from "../data/sampleAssets.js";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error?.message || "The request could not be completed.");
    this.name = "ApiError";
    this.status = status;
    this.code = body?.error?.code || "REQUEST_FAILED";
    this.details = body?.error?.details || {};
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      ...options,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
    });
  } catch {
    throw new ApiError(0, { error: { code: "API_UNAVAILABLE", message: "The asset service could not be reached. Check that the backend is running." } });
  }
  const body = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("/auth/login") && !path.startsWith("/auth/me")) window.dispatchEvent(new Event("vam:session-expired"));
    throw new ApiError(response.status, body);
  }
  return body.data;
}

export function toAssetView(asset) {
  return {
    ...asset,
    location: asset.address || asset.location || "Location not provided",
    villageLabel: asset.villageName || asset.villageLabel || asset.village,
    statusLabel: { good: "In good condition", "needs-attention": "Needs attention", "under-repair": "Under repair" }[asset.status] || asset.status,
    summary: asset.summary || asset.description,
    photo: asset.photo || "",
    coordinateSource: asset.coordinateSource || "demo",
    updatedOn: asset.updatedAt ? new Date(asset.updatedAt).toLocaleDateString() : asset.updatedOn || "Recently updated",
  };
}

export const assetService = {
  filterAssets,
  async getAssets(filters = {}) {
    const params = new URLSearchParams();
    if (filters.query?.trim()) params.set("q", filters.query.trim());
    if (filters.category && filters.category !== "all") params.set("category", filters.category);
    if (filters.village && filters.village !== "all") params.set("village", filters.village);
    if (filters.status && filters.status !== "all") params.set("status", filters.status);
    const rows = await request(`/assets${params.size ? `?${params}` : ""}`);
    return rows.map(toAssetView);
  },
  async getAsset(id) { return toAssetView(await request(`/assets/${encodeURIComponent(id)}`)); },
  getStats() { return request("/stats"); },
  login(credentials) { return request("/auth/login", { method: "POST", body: JSON.stringify(credentials) }); },
  logout() { return request("/auth/logout", { method: "POST" }); },
  getSession() { return request("/auth/me"); },
  createAsset(asset) { return request("/assets", { method: "POST", body: JSON.stringify(toApiAsset(asset)) }).then(toAssetView); },
  updateAsset(asset) { return request(`/assets/${encodeURIComponent(asset.id)}`, { method: "PATCH", body: JSON.stringify(toApiAsset(asset)) }).then(toAssetView); },
  deleteAsset(id) { return request(`/assets/${encodeURIComponent(id)}`, { method: "DELETE" }); },
  getCategoryLabel,
};

function toApiAsset(asset) {
  const excluded = new Set(["id", "villageLabel", "statusLabel", "summary", "location", "updatedOn", "mapX", "mapY", "coordinateSource"]);
  const fields = Object.fromEntries(Object.entries(asset).filter(([key]) => !excluded.has(key)));
  const { location } = asset;
  const villageName = asset.villageName || asset.villageLabel || VILLAGES.find((village) => village.id === asset.village)?.label;
  return { ...fields, villageName, address: asset.address ?? location, photo: asset.photo || null };
}

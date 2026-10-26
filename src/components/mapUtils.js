export const CATEGORY_COLORS = {
  road: "#166534",
  water: "#0369a1",
  building: "#92400e",
  other: "#6b21a8",
};

export const DEFAULT_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || DEFAULT_TILE_URL;

export function getMapAssets(assets = []) {
  return assets.filter((asset) => asset.latitude !== null && asset.latitude !== undefined
    && asset.longitude !== null && asset.longitude !== undefined
    && asset.latitude !== "" && asset.longitude !== ""
    && Number.isFinite(Number(asset.latitude)) && Number.isFinite(Number(asset.longitude)));
}


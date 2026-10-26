import { createContextClient } from "@supabase/server/core";
import { HttpError } from "../utils/httpError.js";
import { getSupabaseEnvironment } from "../services/supabaseEnvironment.js";

const ASSET_COLUMNS = "id,name,category_id,description,village_id,villages!assets_village_id_fkey(name),address,latitude,longitude,status,photo_url,created_at";

function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category_id,
    description: row.description,
    village: row.village_id,
    villageName: row.villages?.name || row.village_id,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    status: row.status,
    photo: row.photo_url,
  };
}

function toRow(asset) {
  const row = {};
  for (const [key, value] of Object.entries(asset)) {
    if (key === "village") row.village_id = value;
    else if (key === "category") row.category_id = value;
    else if (key === "photo") row.photo_url = value;
    else if (["name", "description", "address", "latitude", "longitude", "status"].includes(key)) row[key] = value;
  }
  return row;
}

function unwrap(result, operation) {
  if (!result.error) return result.data;
  if (result.error.code === "23503") throw new HttpError(400, "INVALID_REFERENCE", "Choose an available village and category.");
  if (result.error.code === "42501") throw new HttpError(403, "FORBIDDEN", "Your account does not have permission to manage assets.");
  const error = new Error(`Supabase asset ${operation} failed.`);
  error.cause = result.error;
  throw error;
}

export class SupabaseAssetRepository {
  storage = "supabase";

  constructor(config, { clientFactory = createContextClient } = {}) {
    this.environment = getSupabaseEnvironment(config);
    this.publicClient = clientFactory({ env: this.environment });
    this.clientFactory = clientFactory;
  }

  #client(userClient) { return userClient || this.publicClient; }

  async list(userClient) {
    const rows = unwrap(await this.#client(userClient).from("assets").select(ASSET_COLUMNS).order("id", { ascending: true }), "list");
    return rows.map(fromRow);
  }

  async getById(id, userClient) {
    const row = unwrap(await this.#client(userClient).from("assets").select(ASSET_COLUMNS).eq("id", id).maybeSingle(), "read");
    return row ? fromRow(row) : null;
  }

  async create(asset, userClient) {
    const row = unwrap(await this.#client(userClient).from("assets").insert(toRow(asset)).select(ASSET_COLUMNS).single(), "create");
    return fromRow(row);
  }

  async update(id, patch, userClient) {
    const update = toRow(patch);
    if (!Object.keys(update).length) throw new HttpError(400, "VALIDATION_ERROR", "Provide at least one asset field to update.");
    const row = unwrap(await this.#client(userClient).from("assets").update(update).eq("id", id).select(ASSET_COLUMNS).maybeSingle(), "update");
    return row ? fromRow(row) : null;
  }

  async delete(id, userClient) {
    const row = unwrap(await this.#client(userClient).from("assets").delete().eq("id", id).select("id").maybeSingle(), "delete");
    return Boolean(row);
  }
}

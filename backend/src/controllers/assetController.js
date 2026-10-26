import { CATEGORIES, STATUSES, isAssetId, validateAsset } from "../validation/assetValidation.js";
import { HttpError } from "../utils/httpError.js";

function checkId(id) { if (!isAssetId(id)) throw new HttpError(400, "INVALID_ASSET_ID", "Asset ID must match VA- followed by 4 to 10 uppercase letters or numbers."); }
function checkPayload(body, options) {
  const { errors } = validateAsset(body, options);
  if (Object.keys(errors).length) throw new HttpError(400, "VALIDATION_ERROR", "The asset data is invalid.", errors);
}

export function createAssetController(service) {
  return {
    list: async (req, res) => {
      const { category, status, q, village } = req.query;
      if (category && !CATEGORIES.has(category)) throw new HttpError(400, "INVALID_FILTER", "Category filter is invalid.");
      if (status && !STATUSES.has(status)) throw new HttpError(400, "INVALID_FILTER", "Status filter is invalid.");
      if (q && (typeof q !== "string" || q.length > 120)) throw new HttpError(400, "INVALID_FILTER", "Search text must be at most 120 characters.");
      if (village && (typeof village !== "string" || village.length > 160)) throw new HttpError(400, "INVALID_FILTER", "Village filter is invalid.");
      res.json({ data: await service.list({ category, status, q, village }, req.supabase) });
    },
    get: async (req, res) => {
      checkId(req.params.id);
      const asset = await service.get(req.params.id, req.supabase);
      if (!asset) throw new HttpError(404, "ASSET_NOT_FOUND", "No asset exists with that ID.");
      res.json({ data: asset });
    },
    create: async (req, res) => {
      checkPayload(req.body);
      const asset = await service.create(req.body, req.supabase);
      res.status(201).location(`/api/assets/${asset.id}`).json({ data: asset });
    },
    update: async (req, res) => {
      checkId(req.params.id);
      checkPayload(req.body, { partial: true });
      if (!Object.keys(req.body).length) throw new HttpError(400, "VALIDATION_ERROR", "Provide at least one asset field to update.");
      const current = await service.get(req.params.id, req.supabase);
      if (!current) throw new HttpError(404, "ASSET_NOT_FOUND", "No asset exists with that ID.");
      if (req.body.village && req.body.village !== current.village && !req.body.villageName) {
        throw new HttpError(400, "VALIDATION_ERROR", "The asset data is invalid.", { villageName: "Provide villageName when changing village." });
      }
      const asset = await service.update(req.params.id, req.body, req.supabase);
      if (!asset) throw new HttpError(404, "ASSET_NOT_FOUND", "No asset exists with that ID.");
      res.json({ data: asset });
    },
    remove: async (req, res) => {
      checkId(req.params.id);
      const deleted = await service.delete(req.params.id, req.supabase);
      if (!deleted) throw new HttpError(404, "ASSET_NOT_FOUND", "No asset exists with that ID.");
      res.json({ data: { id: req.params.id, deleted: true } });
    },
    stats: async (_req, res) => res.json({ data: await service.stats() }),
  };
}

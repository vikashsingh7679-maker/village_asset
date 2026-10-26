export class AssetService {
  constructor(repository) { this.repository = repository; }
  async list(filters = {}) {
    const assets = await this.repository.list();
    const query = (filters.q || "").trim().toLowerCase();
    return assets.filter((asset) => (!query || [asset.id, asset.name, asset.category, asset.description, asset.villageName, asset.address].join(" ").toLowerCase().includes(query))
      && (!filters.category || asset.category === filters.category)
      && (!filters.village || asset.village === filters.village)
      && (!filters.status || asset.status === filters.status));
  }
  get(id) { return this.repository.getById(id); }
  create(data) { return this.repository.create(data); }
  update(id, patch) { return this.repository.update(id, patch); }
  delete(id) { return this.repository.delete(id); }
  async stats() {
    const assets = await this.repository.list();
    const byCategory = Object.fromEntries(["road", "water", "building", "other"].map((key) => [key, assets.filter((asset) => asset.category === key).length]));
    const byStatus = Object.fromEntries(["good", "needs-attention", "under-repair"].map((key) => [key, assets.filter((asset) => asset.status === key).length]));
    return { total: assets.length, byCategory, byStatus };
  }
}

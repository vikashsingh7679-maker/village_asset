import { seedAssets } from "../data/seedAssets.js";

export class InMemoryAssetRepository {
  #assets;
  #nextId;
  constructor(initialAssets = seedAssets) {
    this.#assets = structuredClone(initialAssets);
    this.#nextId = Math.max(1000, ...this.#assets.map((asset) => Number(asset.id.slice(3)) || 0)) + 1;
  }
  async list() { return structuredClone(this.#assets); }
  async getById(id) { const item = this.#assets.find((asset) => asset.id === id); return item ? structuredClone(item) : null; }
  async create(data) {
    const asset = { ...structuredClone(data), id: `VA-${this.#nextId++}` };
    this.#assets.unshift(asset);
    return structuredClone(asset);
  }
  async update(id, patch) {
    const index = this.#assets.findIndex((asset) => asset.id === id);
    if (index < 0) return null;
    this.#assets[index] = { ...this.#assets[index], ...structuredClone(patch) };
    return structuredClone(this.#assets[index]);
  }
  async delete(id) {
    const index = this.#assets.findIndex((asset) => asset.id === id);
    if (index < 0) return false;
    this.#assets.splice(index, 1);
    return true;
  }
}

import { CATEGORIES, STATUSES, VILLAGES } from "../data/sampleAssets.js";
import { IconSearch } from "./icons.jsx";

export default function FilterBar({ filters, onChange, onClear, resultCount }) {
  return (
    <section className="card" aria-labelledby="filter-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="filter-heading" className="text-xl font-bold text-ink">
            Find an asset
          </h2>
          <p className="mt-1 text-base text-muted">
            Search by name or place. You can also narrow the list by category, village, or condition.
          </p>
        </div>
        <p className="text-sm font-semibold text-village-800">
          Showing {resultCount} {resultCount === 1 ? "item" : "items"}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="md:col-span-2 xl:col-span-4">
          <label htmlFor="asset-search" className="field-label">
            Search
          </label>
          <div className="relative">
            <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted" />
            <input
              id="asset-search"
              className="field pl-11"
              type="search"
              placeholder="Try “school”, “pond”, or “Sundarpur”"
              value={filters.query}
              onChange={(event) => onChange({ ...filters, query: event.target.value })}
            />
          </div>
        </div>

        <div>
          <label htmlFor="category-filter" className="field-label">
            Category
          </label>
          <select
            id="category-filter"
            className="field"
            value={filters.category}
            onChange={(event) => onChange({ ...filters, category: event.target.value })}
          >
            {CATEGORIES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="village-filter" className="field-label">
            Village
          </label>
          <select
            id="village-filter"
            className="field"
            value={filters.village}
            onChange={(event) => onChange({ ...filters, village: event.target.value })}
          >
            {VILLAGES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="status-filter" className="field-label">
            Status
          </label>
          <select
            id="status-filter"
            className="field"
            value={filters.status}
            onChange={(event) => onChange({ ...filters, status: event.target.value })}
          >
            {STATUSES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button type="button" className="btn btn-secondary w-full" onClick={onClear}>
            Reset Filters
          </button>
        </div>
      </div>
    </section>
  );
}

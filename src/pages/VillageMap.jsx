import AssetCard from "../components/AssetCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import FilterBar from "../components/FilterBar.jsx";
import MapPreview from "../components/MapPreview.jsx";
import SampleDataBanner from "../components/SampleDataBanner.jsx";
import useAssetFilters from "../hooks/useAssetFilters.js";
import useAssetStore from "../hooks/useAssetStore.js";
import { useSearchParams } from "react-router-dom";

export default function VillageMap() {
  const { assets } = useAssetStore();
  const { filters, setFilters, results, clearFilters } = useAssetFilters(assets);
  const [searchParams] = useSearchParams();
  const focusedAsset = searchParams.get("asset");
  const highlighted = results.find((asset) => asset.id === focusedAsset);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">Village map</h1>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-muted">
          Explore asset pins on an OpenStreetMap map. Search by asset name, choose a category or village, then tap a pin for details. Sample coordinates are illustrative and have not been verified.
        </p>
      </header>

      <SampleDataBanner />

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
        resultCount={results.length}
      />

      {highlighted && <p role="status" className="rounded-xl border border-village-200 bg-village-100 px-4 py-3 font-semibold text-village-800">Map focus: {highlighted.name} · {highlighted.latitude}, {highlighted.longitude}</p>}
      <MapPreview assets={results} title="Village asset map" selectedId={focusedAsset} height="min(68vh, 44rem)" showFullMapLink={false} />

      {results.length === 0 ? (
        <EmptyState
          title="No places to show"
          message="The map is empty because no sample assets match the current filters."
          action={
            <button type="button" className="btn btn-primary" onClick={clearFilters}>
              Show all sample places
            </button>
          }
        />
      ) : (
        <section aria-labelledby="map-list-heading">
          <h2 id="map-list-heading" className="mb-4 text-xl font-bold text-ink">
            Places on this map
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {results.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

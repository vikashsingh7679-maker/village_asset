import FilterBar from "../components/FilterBar.jsx";
import MapPreview from "../components/MapPreview.jsx";
import RecentAssets from "../components/RecentAssets.jsx";
import SampleDataBanner from "../components/SampleDataBanner.jsx";
import StatCard from "../components/StatCard.jsx";
import {
  IconBuilding,
  IconCollection,
  IconDots,
  IconRoad,
  IconWater,
} from "../components/icons.jsx";
import useAssetFilters from "../hooks/useAssetFilters.js";
import useAssetStore from "../hooks/useAssetStore.js";

export default function Dashboard() {
  const { assets, stats, loading, error } = useAssetStore();
  const { filters, setFilters, results, clearFilters } = useAssetFilters(assets);
  const counts = { total: stats.total ?? 0, road: stats.byCategory?.road ?? 0, water: stats.byCategory?.water ?? 0, building: stats.byCategory?.building ?? 0, other: stats.byCategory?.other ?? 0 };
  const recent = results.slice(0, 4);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header>
        <p className="text-sm font-semibold tracking-wide text-village-700 uppercase">
          Public dashboard
        </p>
        <h1 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
          See village assets at a glance
        </h1>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-muted">
          Anyone can use this page without logging in. It shows community assets using clearly marked sample records and illustrative coordinates.
        </p>
      </header>

      <SampleDataBanner />
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-semibold text-red-800">{error}</p>}

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Asset totals
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          <StatCard
            label="Total assets"
            value={loading ? "…" : counts.total}
            hint="All sample records together"
            icon={IconCollection}
          />
          <StatCard
            label="Roads"
            value={loading ? "…" : counts.road}
            hint="Streets and connecting roads"
            icon={IconRoad}
          />
          <StatCard
            label="Water resources"
            value={loading ? "…" : counts.water}
            hint="Wells, ponds, and tanks"
            icon={IconWater}
          />
          <StatCard
            label="Public buildings"
            value={loading ? "…" : counts.building}
            hint="Schools, offices, and clinics"
            icon={IconBuilding}
          />
          <StatCard
            label="Other assets"
            value={loading ? "…" : counts.other}
            hint="Lights, playgrounds, and more"
            icon={IconDots}
          />
        </div>
      </section>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
        resultCount={results.length}
      />

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-2">
          <MapPreview assets={results} height="17rem" />
        </div>
        <div className="xl:col-span-3">
          <RecentAssets assets={recent} />
        </div>
      </div>
    </div>
  );
}

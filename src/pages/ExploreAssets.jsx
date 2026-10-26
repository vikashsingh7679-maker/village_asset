import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link, useSearchParams } from "react-router-dom";
import AssetCard from "../components/AssetCard.jsx";
import AssetForm from "../components/AssetForm.jsx";
import EmptyState from "../components/EmptyState.jsx";
import FilterBar from "../components/FilterBar.jsx";
import SampleDataBanner from "../components/SampleDataBanner.jsx";
import useAssetFilters from "../hooks/useAssetFilters.js";
import useAssetStore from "../hooks/useAssetStore.js";
import StatusBadge from "../components/StatusBadge.jsx";
import { getCategoryLabel } from "../data/sampleAssets.js";
import { assetService } from "../services/assetService.js";

export default function ExploreAssets() {
  const { assets, manager, loading, error: loadError, addAsset, updateAsset, deleteAsset } = useAssetStore();
  const canManage = manager?.permissions?.includes("assets:manage");
  const { filters, setFilters, results, clearFilters } = useAssetFilters(assets);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(undefined);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [searchParams] = useSearchParams();
  const requestedAssetId = searchParams.get("asset");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!requestedAssetId) return;
    let active = true;
    assetService.getAsset(requestedAssetId).then((asset) => { if (active) setSelected(asset); }).catch((detailError) => { if (active) setActionError(detailError.message); });
    return () => { active = false; };
  }, [requestedAssetId]);

  async function saveAsset(asset) {
    setActionError("");
    if (editing) { await updateAsset(asset); setNotice("Asset updated successfully."); }
    else { await addAsset(asset); setNotice("Asset added successfully."); }
    setEditing(undefined);
  }

  async function removeAsset(id) {
    try { await deleteAsset(id); setSelected(null); setNotice("Asset deleted successfully."); setActionError(""); }
    catch (deleteError) { setActionError(deleteError.message); }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">Explore assets</h1>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-muted">
          Browse the sample list of community assets. Use search and filters to find a road,
          water source, building, or other public item.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        {canManage ? <><span className="rounded-full bg-village-100 px-3 py-2 text-sm font-semibold text-village-800">Development demo manager</span><button type="button" className="btn btn-primary" onClick={() => setEditing(null)}>Add Asset</button></> : <button type="button" className="btn btn-primary" onClick={() => navigate("/login", { state: { manage: true, from: location.pathname } })}>Manage assets</button>}
      </div>
      {notice && <p role="status" className="rounded-xl border border-village-200 bg-village-100 px-4 py-3 font-semibold text-village-800">{notice}</p>}
      {(loadError || actionError) && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-semibold text-red-800">{actionError || loadError}</p>}

      <SampleDataBanner />

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
        resultCount={results.length}
      />

      {loading ? <p role="status" className="card">Loading assets…</p> : results.length === 0 ? (
        <EmptyState
          title={assets.length === 0 ? "No assets found" : "No results match your filters"}
          message="Try clearing the search box or choosing All categories, All villages, and All statuses."
          action={
            <button type="button" className="btn btn-primary" onClick={clearFilters}>
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
            {results.map((asset) => (
            <AssetCard key={asset.id} asset={asset} onView={(item) => { assetService.getAsset(item.id).then(setSelected).catch((detailError) => setActionError(detailError.message)); }} />
          ))}
        </div>
      )}
      {selected && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="asset-detail-title" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-village-700">{selected.id} · {getCategoryLabel(selected.category)}</p><h2 id="asset-detail-title" className="mt-1 text-2xl font-bold text-ink">{selected.name}</h2></div><button type="button" className="btn btn-secondary min-h-10 px-3" onClick={() => setSelected(null)}>Close</button></div>
          {selected.photo && <img src={selected.photo} alt={selected.name} className="mt-4 max-h-64 w-full rounded-xl object-cover" />}
          <p className="mt-4 leading-relaxed text-muted">{selected.description || selected.summary}</p>
          <div className="mt-4"><StatusBadge status={selected.status} label={selected.statusLabel} /></div>
          <dl className="mt-5 grid gap-4 rounded-xl bg-village-50 p-4 sm:grid-cols-2"><div><dt className="field-label">Village</dt><dd>{selected.villageLabel}</dd></div><div><dt className="field-label">Address or landmark</dt><dd>{selected.location}</dd></div><div><dt className="field-label">Latitude (demo)</dt><dd>{selected.latitude}</dd></div><div><dt className="field-label">Longitude (demo)</dt><dd>{selected.longitude}</dd></div></dl>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row"><Link className="btn btn-primary flex-1" to={`/map?asset=${encodeURIComponent(selected.id)}`} onClick={() => setSelected(null)}>View on Map</Link>{canManage && <><button className="btn btn-secondary" onClick={() => { setEditing(selected); setSelected(null); }}>Edit Asset</button><button className="btn btn-secondary border-red-700 text-red-800 hover:bg-red-50" onClick={() => { if (window.confirm(`Delete “${selected.name}” (${selected.id})? This action cannot be undone.`)) removeAsset(selected.id); }}>Delete Asset</button></>}</div>
        </section>
      </div>}
      {editing !== undefined && canManage && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"><section role="dialog" aria-modal="true" aria-labelledby="asset-form-title" className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-7"><h2 id="asset-form-title" className="mb-5 text-2xl font-bold">{editing ? "Edit Asset" : "Add Asset"}</h2><AssetForm asset={editing || undefined} onCancel={() => setEditing(undefined)} onSave={saveAsset} /></section></div>}
    </div>
  );
}

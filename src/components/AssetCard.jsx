import { getCategoryLabel } from "../data/sampleAssets.js";
import StatusBadge from "./StatusBadge.jsx";

export default function AssetCard({ asset, onView }) {
  return (
    <article className="card flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-bold text-ink">{asset.name}</h3>
        <StatusBadge status={asset.status} label={asset.statusLabel} />
      </div>
      <p className="text-base leading-relaxed text-muted">{asset.description || asset.summary}</p>
      <dl className="mt-auto grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-ink">Village</dt>
          <dd className="text-muted">{asset.villageLabel}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">Category</dt>
          <dd className="text-muted">{getCategoryLabel(asset.category)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-semibold text-ink">Where it is</dt>
          <dd className="text-muted">{asset.location}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">Record number</dt>
          <dd className="text-muted">{asset.id}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">Last updated</dt>
          <dd className="text-muted">{asset.updatedOn}</dd>
        </div>
        <div className="sm:col-span-2">
            <dt className="font-semibold text-ink">{asset.coordinateSource === "demo" ? "Coordinates (illustrative)" : "Coordinates"}</dt>
          <dd className="text-muted">{asset.latitude}, {asset.longitude}</dd>
        </div>
      </dl>
      {onView && <button type="button" className="btn btn-secondary mt-2 w-full" onClick={() => onView(asset)}>View asset details</button>}
    </article>
  );
}

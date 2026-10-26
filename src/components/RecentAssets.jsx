import { Link } from "react-router-dom";
import AssetCard from "./AssetCard.jsx";
import EmptyState from "./EmptyState.jsx";

export default function RecentAssets({ assets }) {
  return (
    <section aria-labelledby="recent-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="recent-heading" className="text-xl font-bold text-ink">
            Recently listed assets
          </h2>
          <p className="mt-1 text-base text-muted">
            Sample records shown so you can see how community assets will appear.
          </p>
        </div>
        <Link to="/explore" className="btn btn-secondary">
          View all assets
        </Link>
      </div>

      {assets.length === 0 ? (
        <EmptyState
          title="No matching assets"
          message="No sample records match the current search or filters."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {assets.map((asset) => (
            <AssetCard key={asset.id} asset={asset} />
          ))}
        </div>
      )}
    </section>
  );
}

import { Link } from "react-router-dom";
import InteractiveMap from "./InteractiveMap.jsx";
import MapLegend from "./MapLegend.jsx";

export default function MapPreview({ assets, title = "Map preview", selectedId = null, height = "18rem", showFullMapLink = true }) {
  return <section className="card overflow-hidden p-0" aria-labelledby="map-preview-heading">
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-village-100 px-5 py-4">
      <div><h2 id="map-preview-heading" className="text-xl font-bold text-ink">{title}</h2><p className="mt-1 text-base text-muted">Browse illustrative sample asset locations.</p></div>
      {showFullMapLink && <Link to="/map" className="btn btn-secondary min-h-10 px-3 py-2 text-sm">Open full map</Link>}
    </div>
    <div className="p-3 sm:p-4"><InteractiveMap assets={assets} height={height} selectedId={selectedId} ariaLabel="Interactive map preview of village assets" /><div className="px-1 pt-3"><MapLegend /></div></div>
  </section>;
}

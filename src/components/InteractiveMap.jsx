import { Component, useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { Link } from "react-router-dom";
import { getCategoryLabel } from "../data/sampleAssets.js";
import { CATEGORY_COLORS, getMapAssets, TILE_URL } from "./mapUtils.js";

function MapViewport({ center, zoom, resetKey }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: false });
  }, [center, map, resetKey, zoom]);
  return null;
}

function PointSelector({ onSelect }) {
  useMapEvents({ click(event) { onSelect?.([event.latlng.lat, event.latlng.lng]); } });
  return null;
}

class MapErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="flex min-h-56 items-center justify-center rounded-xl bg-village-50 p-6 text-center text-muted" role="status">The map could not be loaded. Check your connection and try again.</div>;
    return this.props.children;
  }
}

function TileStatus({ onError }) {
  const events = useMemo(() => ({ tileerror: onError }), [onError]);
  return <TileLayer url={TILE_URL} attribution={'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'} eventHandlers={events} />;
}

export default function InteractiveMap({
  assets = [],
  height = "28rem",
  center: requestedCenter,
  zoom: requestedZoom,
  selectedId,
  onCoordinateSelect,
  selectionPoint,
  interactive = true,
  showZoom = true,
  ariaLabel = "Map showing village assets",
}) {
  const [tileError, setTileError] = useState(false);
  const plotted = useMemo(() => getMapAssets(assets), [assets]);
  const selected = plotted.find((asset) => asset.id === selectedId);
  const calculatedCenter = useMemo(() => requestedCenter || (selected ? [Number(selected.latitude), Number(selected.longitude)] : plotted.length
    ? [plotted.reduce((sum, asset) => sum + Number(asset.latitude), 0) / plotted.length, plotted.reduce((sum, asset) => sum + Number(asset.longitude), 0) / plotted.length]
    : [26.85, 80.95]), [plotted, requestedCenter, selected]);
  const calculatedZoom = requestedZoom ?? (selected ? 15 : 12);
  const centerLatitude = calculatedCenter[0];
  const centerLongitude = calculatedCenter[1];
  const [resetKey, setResetKey] = useState(0);
  const [mapCenter, setMapCenter] = useState(calculatedCenter);
  const [mapZoom, setMapZoom] = useState(calculatedZoom);

  useEffect(() => {
    setMapCenter([centerLatitude, centerLongitude]);
    setMapZoom(calculatedZoom);
  }, [centerLatitude, centerLongitude, calculatedZoom]);

  const handleReset = () => {
    setMapCenter(requestedCenter || (plotted.length
      ? [plotted.reduce((sum, asset) => sum + Number(asset.latitude), 0) / plotted.length, plotted.reduce((sum, asset) => sum + Number(asset.longitude), 0) / plotted.length]
      : [26.85, 80.95]));
    setMapZoom(requestedZoom ?? 12);
    setResetKey((value) => value + 1);
  };

  return <MapErrorBoundary>
    <div className="relative overflow-hidden rounded-xl border border-village-200 bg-village-50">
      <MapContainer center={mapCenter} zoom={mapZoom} zoomControl={showZoom} scrollWheelZoom={interactive} dragging={interactive} doubleClickZoom={interactive} touchZoom={interactive} keyboard={interactive} className="leaflet-village-map" style={{ height, width: "100%" }} aria-label={ariaLabel}>
        <MapViewport center={mapCenter} zoom={mapZoom} resetKey={resetKey} />
        <TileStatus onError={() => setTileError(true)} />
        {onCoordinateSelect && <PointSelector onSelect={onCoordinateSelect} />}
        {plotted.map((asset) => <CircleMarker
          key={asset.id}
          center={[Number(asset.latitude), Number(asset.longitude)]}
          radius={asset.id === selectedId ? 10 : 7}
          pathOptions={{ color: "#ffffff", weight: 2, fillColor: CATEGORY_COLORS[asset.category] || CATEGORY_COLORS.other, fillOpacity: 0.96 }}
        >
          <Popup>
            <div className="min-w-44 space-y-1.5 text-sm">
              <p className="font-bold text-ink">{asset.name}</p>
              <p><strong>Category:</strong> {getCategoryLabel(asset.category)}</p>
              <p><strong>Village:</strong> {asset.villageLabel || asset.villageName || asset.village}</p>
              <p><strong>Status:</strong> {asset.statusLabel || (asset.status === "good" ? "In good condition" : asset.status === "under-repair" ? "Under repair" : "Needs attention")}</p>
              <Link className="font-semibold text-village-700 underline" to={`/explore?asset=${encodeURIComponent(asset.id)}`}>View full details</Link>
              {asset.coordinateSource === "demo" && <p className="text-xs text-amber-800">Illustrative demo coordinate</p>}
            </div>
          </Popup>
        </CircleMarker>)}
        {selectionPoint && <CircleMarker center={selectionPoint} radius={9} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#be123c", fillOpacity: 1 }} />}
      </MapContainer>
      {(tileError || assets.length !== plotted.length) && <div className="absolute top-2 right-2 left-2 z-[1000] flex flex-col gap-2 sm:left-auto sm:max-w-sm">
        {tileError && <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">Map tiles are not available right now. Asset details are still available below.</p>}
        {assets.length !== plotted.length && <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">{assets.length - plotted.length} {assets.length - plotted.length === 1 ? "asset has" : "assets have"} no coordinates and {assets.length - plotted.length === 1 ? "is" : "are"} not shown on the map.</p>}
      </div>}
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs leading-relaxed text-muted">Map data © OpenStreetMap contributors. Demo pins are illustrative, not verified asset locations.</p>
      <button type="button" className="btn btn-secondary min-h-10 px-3 py-2 text-sm" onClick={handleReset}>Reset map view</button>
    </div>
    {onCoordinateSelect && <p className="mt-2 text-sm text-muted">Click the map to choose an approximate point. Selected point: {selectionPoint ? `${selectionPoint[0].toFixed(5)}, ${selectionPoint[1].toFixed(5)}` : "none yet"}. Confirm coordinates before using them for official records.</p>}
  </MapErrorBoundary>;
}


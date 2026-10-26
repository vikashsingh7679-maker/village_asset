import { useState } from "react";
import { CATEGORIES, STATUSES, VILLAGES } from "../data/sampleAssets.js";
import InteractiveMap from "./InteractiveMap.jsx";

const blank = { name: "", category: "road", description: "", village: "sundarpur", location: "", latitude: "", longitude: "", status: "good", photo: "" };

export default function AssetForm({ asset, onCancel, onSave }) {
  const [values, setValues] = useState(asset ? { ...asset, description: asset.description || asset.summary, latitude: String(asset.latitude ?? ""), longitude: String(asset.longitude ?? "") } : blank);
  const [error, setError] = useState("");
  const [serverDetails, setServerDetails] = useState({});
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const selectedLat = Number(values.latitude);
  const selectedLng = Number(values.longitude);
  const selectedPoint = values.latitude !== "" && values.longitude !== "" && Number.isFinite(selectedLat) && Number.isFinite(selectedLng) ? [selectedLat, selectedLng] : null;
  const set = (key) => (event) => { setServerDetails({}); setValues((prev) => ({ ...prev, [key]: event.target.value })); };
  function submit(event) {
    event.preventDefault();
    if (values.name.trim().length < 3) { setError("Enter an asset name with at least 3 characters."); return; }
    if (values.description.trim().length < 10) { setError("Add a description with at least 10 characters."); return; }
    if (!values.location.trim()) { setError("Enter an address or nearby landmark."); return; }
    if (!values.latitude.trim() || !values.longitude.trim()) { setError("Enter both latitude and longitude coordinates."); return; }
    if (values.photo && !/^https?:\/\//i.test(values.photo)) { setError("Enter a complete photo URL beginning with http:// or https://."); return; }
    const lat = Number(values.latitude), lng = Number(values.longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setError("Enter a valid latitude (−90 to 90) and longitude (−180 to 180)."); return;
    }
    const villageLabel = VILLAGES.find((v) => v.id === values.village)?.label || "Sundarpur";
    const statusLabel = STATUSES.find((s) => s.id === values.status)?.label || "In good condition";
    const next = { ...values, id: asset?.id || `VA-${Date.now().toString().slice(-5)}`, villageLabel, statusLabel, summary: values.description, latitude: lat, longitude: lng, coordinateSource: "demo", updatedOn: "Just now", mapX: 50, mapY: 50 };
    Promise.resolve(onSave(next)).catch((saveError) => { setError(saveError.message || "The asset could not be saved. Please try again."); setServerDetails(saveError.details || {}); });
  }
  const field = (label, key, props = {}) => { const { optional, ...inputProps } = props; return <div><label className="field-label" htmlFor={`asset-${key}`}>{label}</label><input className="field" id={`asset-${key}`} value={values[key]} onChange={set(key)} required={!optional} {...inputProps} /></div>; };
  return <form onSubmit={submit} className="space-y-4" noValidate>
    {error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800"><p>{error}</p>{Object.keys(serverDetails).length > 0 && <ul className="mt-2 list-inside list-disc font-normal">{Object.entries(serverDetails).map(([field, message]) => <li key={field}>{field}: {message}</li>)}</ul>}</div>}
    {field("Asset name", "name", { minLength: 3, placeholder: "e.g. Community water point" })}
    <div><label className="field-label" htmlFor="asset-category">Category</label><select id="asset-category" className="field" value={values.category} onChange={set("category")}>{CATEGORIES.filter((x) => x.id !== "all").map((x) => <option value={x.id} key={x.id}>{x.label}</option>)}</select></div>
    <div><label className="field-label" htmlFor="asset-description">Description</label><textarea id="asset-description" className="field min-h-24 py-3" value={values.description} onChange={set("description")} minLength={10} required placeholder="Describe the asset and its condition" /></div>
    <div className="grid gap-4 sm:grid-cols-2"><div><label className="field-label" htmlFor="asset-village">Village</label><select id="asset-village" className="field" value={values.village} onChange={set("village")}>{VILLAGES.filter((x) => x.id !== "all").map((x) => <option value={x.id} key={x.id}>{x.label}</option>)}</select></div>{field("Address or landmark", "location", { placeholder: "Near the village centre" })}</div>
    <div className="grid gap-4 sm:grid-cols-2">{field("Latitude (illustrative)", "latitude", { type: "number", step: "any", placeholder: "26.8467" })}{field("Longitude (illustrative)", "longitude", { type: "number", step: "any", placeholder: "80.9462" })}</div>
    <div className="space-y-3 rounded-xl border border-village-200 bg-village-50 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold text-ink">Choose a point on the map</p><p className="text-sm text-muted">This is an approximate demo location until checked in the field.</p></div><button type="button" className="btn btn-secondary min-h-10 px-3 py-2 text-sm" aria-expanded={showLocationPicker} onClick={() => setShowLocationPicker((visible) => !visible)}>{showLocationPicker ? "Hide map" : selectedPoint ? "Adjust point on map" : "Choose on map"}</button></div>{showLocationPicker && <InteractiveMap assets={[]} height="16rem" center={selectedPoint || [26.85, 80.95]} zoom={selectedPoint ? 14 : 11} selectionPoint={selectedPoint} onCoordinateSelect={([latitude, longitude]) => { setValues((previous) => ({ ...previous, latitude: latitude.toFixed(6), longitude: longitude.toFixed(6) })); setError(""); }} ariaLabel="Choose an approximate asset location" />}</div>
    <div><label className="field-label" htmlFor="asset-status">Status</label><select id="asset-status" className="field" value={values.status} onChange={set("status")}>{STATUSES.filter((x) => x.id !== "all").map((x) => <option value={x.id} key={x.id}>{x.label}</option>)}</select></div>
    {field("Photo URL (optional)", "photo", { optional: true, type: "url", placeholder: "https://…" })}
    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end"><button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="btn btn-primary">{asset ? "Save changes" : "Add asset"}</button></div>
  </form>;
}

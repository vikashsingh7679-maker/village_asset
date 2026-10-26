import { getCategoryLabel } from "../data/sampleAssets.js";
import { CATEGORY_COLORS } from "./mapUtils.js";

export default function MapLegend() {
  return <ul aria-label="Map category legend" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
    {Object.entries(CATEGORY_COLORS).map(([id, color]) => <li key={id} className="flex items-center gap-2"><span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border-2 border-white shadow" style={{ backgroundColor: color }} />{getCategoryLabel(id)}</li>)}
  </ul>;
}

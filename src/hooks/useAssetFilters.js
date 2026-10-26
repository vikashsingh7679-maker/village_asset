import { useMemo, useState } from "react";
import { assetService } from "../services/assetService.js";

const INITIAL_FILTERS = {
  query: "",
  category: "all",
  village: "all",
  status: "all",
};

export default function useAssetFilters(source = []) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const results = useMemo(
    () => assetService.filterAssets(source, filters),
    [source, filters],
  );

  function clearFilters() {
    setFilters(INITIAL_FILTERS);
  }

  return { filters, setFilters, results, clearFilters };
}

import { useContext } from "react";
import { AssetStore } from "../context/assetStoreContext.js";

export default function useAssetStore() {
  const value = useContext(AssetStore);
  if (!value) throw new Error("useAssetStore must be used inside AssetStoreProvider");
  return value;
}

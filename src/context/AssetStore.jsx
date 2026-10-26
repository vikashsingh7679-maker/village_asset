import { useCallback, useEffect, useMemo, useState } from "react";
import { assetService } from "../services/assetService.js";
import { AssetStore } from "./assetStoreContext.js";

export function AssetStoreProvider({ children }) {
  const [assets, setAssets] = useState([]);
  const [stats, setStats] = useState({ total: 0, byCategory: {}, byStatus: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [manager, setManager] = useState(null);
  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [nextAssets, nextStats] = await Promise.all([assetService.getAssets(), assetService.getStats()]);
      setAssets(nextAssets);
      setStats(nextStats);
    } catch (nextError) {
      setError(nextError.message);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    refresh();
    assetService.getSession().then(setManager).catch(() => setManager(null)).finally(() => setAuthLoading(false));
    const onExpired = () => { setManager(null); setSessionExpired(true); };
    window.addEventListener("vam:session-expired", onExpired);
    return () => window.removeEventListener("vam:session-expired", onExpired);
  }, [refresh]);

  const signIn = useCallback(async (credentials) => {
    const result = await assetService.login(credentials);
    setManager(result.user);
    setSessionExpired(false);
    return result.user;
  }, []);
  const signOut = useCallback(async () => { try { await assetService.logout(); } finally { setManager(null); } }, []);
  const addAsset = useCallback(async (asset) => { const created = await assetService.createAsset(asset); await refresh(); return created; }, [refresh]);
  const updateAsset = useCallback(async (asset) => { const updated = await assetService.updateAsset(asset); await refresh(); return updated; }, [refresh]);
  const deleteAsset = useCallback(async (id) => { await assetService.deleteAsset(id); await refresh(); }, [refresh]);
  const clearSessionExpired = useCallback(() => setSessionExpired(false), []);
  const value = useMemo(() => ({ assets, stats, loading, error, refresh, manager, authLoading, sessionExpired, clearSessionExpired, signIn, signOut, addAsset, updateAsset, deleteAsset }), [assets, stats, loading, error, refresh, manager, authLoading, sessionExpired, clearSessionExpired, signIn, signOut, addAsset, updateAsset, deleteAsset]);
  return <AssetStore.Provider value={value}>{children}</AssetStore.Provider>;
}

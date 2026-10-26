import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout.jsx";
import About from "./pages/About.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ExploreAssets from "./pages/ExploreAssets.jsx";
import Login from "./pages/Login.jsx";
import VillageMap from "./pages/VillageMap.jsx";
import { AssetStoreProvider } from "./context/AssetStore.jsx";

export default function App() {
  return (
    <AssetStoreProvider><Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/explore" element={<ExploreAssets />} />
        <Route path="/map" element={<VillageMap />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes></AssetStoreProvider>
  );
}

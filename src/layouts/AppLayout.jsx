import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { IconClose, IconMenu } from "../components/icons.jsx";
import Sidebar from "../components/Sidebar.jsx";
import useAssetStore from "../hooks/useAssetStore.js";

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { manager, signOut, sessionExpired, clearSessionExpired } = useAssetStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-village-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-xl focus:bg-white focus:px-4 focus:py-3"
      >
        Skip to main content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 bg-village-900 lg:block">
        <Sidebar />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-[min(20rem,88vw)] bg-village-900 shadow-xl">
            <button
              type="button"
              className="absolute top-4 right-4 rounded-xl bg-village-800 p-2 text-white"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
            >
              <IconClose className="h-6 w-6" />
            </button>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-village-100 bg-white/95 backdrop-blur-sm">
          <div className="flex min-h-16 items-center gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              className="btn btn-secondary px-3 lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen(true)}
            >
              <IconMenu className="h-6 w-6" />
              Menu
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold text-ink">
                Village Asset Mapping System
              </p>
              <p className="hidden text-sm text-muted sm:block">
                Public information for residents and local administrators
              </p>
            </div>
            {manager?.permissions?.includes("assets:manage") ? <div className="flex shrink-0 items-center gap-2"><span className="hidden text-sm font-semibold text-village-800 sm:inline">{manager.username}</span><button type="button" onClick={async () => { await signOut(); navigate("/explore"); }} className="btn btn-secondary px-3">Sign out</button></div> : null}
          </div>
        </header>

        <main id="main-content" className="px-4 py-6 sm:px-6 lg:px-8">
          {sessionExpired && <div role="status" className="mx-auto mb-5 flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-950"><span>Your manager session expired. Sign in again to manage assets.</span><button type="button" className="btn btn-secondary min-h-10 px-3 py-2" onClick={() => { clearSessionExpired(); navigate("/login", { state: { manage: true } }); }}>Sign in again</button></div>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import useAssetStore from "../hooks/useAssetStore.js";

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signIn, manager, authLoading } = useAssetStore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  if (!location.state?.manage) return <Navigate to="/explore" replace />;
  if (manager?.permissions?.includes("assets:manage")) return <Navigate to={location.state.from || "/explore"} replace />;
  async function submit(event) {
    event.preventDefault(); setError(""); setSubmitting(true);
    try { await signIn({ username, password }); navigate(location.state.from || "/explore", { replace: true }); }
    catch (loginError) { setError(loginError.message); }
    finally { setSubmitting(false); }
  }
  return <div className="mx-auto flex max-w-xl flex-col gap-6">
    <header><p className="text-sm font-semibold tracking-wide text-village-700 uppercase">Asset managers only</p><h1 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">Manage village assets</h1><p className="mt-3 text-lg leading-relaxed text-muted">Sign in to add, update, or remove asset records.</p></header>
    <section className="card space-y-4">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      <form className="space-y-4" onSubmit={submit}>
        <div><label className="field-label" htmlFor="manager-username">Email address or username</label><input className="field" id="manager-username" autoComplete="username" required maxLength={160} value={username} onChange={(event) => setUsername(event.target.value)} /></div>
        <div><label className="field-label" htmlFor="manager-password">Password</label><input className="field" id="manager-password" type="password" autoComplete="current-password" required maxLength={256} value={password} onChange={(event) => setPassword(event.target.value)} /></div>
        <button className="btn btn-primary w-full" type="submit" disabled={submitting || authLoading}>{submitting ? "Signing in…" : "Sign in to manage assets"}</button>
      </form>
      <button className="btn btn-secondary w-full" type="button" onClick={() => navigate("/explore")}>Return to public directory</button>
    </section>
  </div>;
}

export default function About() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">About this system</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted">
          Village is a public asset mapping system. It is meant to help residents and local
          administrators see what community assets exist, where they are, and how they are doing.
        </p>
      </header>

      <section className="card">
        <h2 className="text-xl font-bold text-ink">Who can use it</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted">
          <li>Residents can look at the dashboard, asset list, and map without signing in.</li>
          <li>Local administrators can browse the same public pages.</li>
          <li>Authorized asset managers sign in before adding, updating, or removing records.</li>
        </ul>
      </section>

      <section className="card">
        <h2 className="text-xl font-bold text-ink">What you can find here</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted">
          <li>Roads and connecting paths</li>
          <li>Water resources such as wells, ponds, and tanks</li>
          <li>Public buildings such as schools, offices, and clinics</li>
          <li>Other shared assets such as lights and playgrounds</li>
        </ul>
      </section>

      <section className="card border-amber-200 bg-amber-50">
        <h2 className="text-xl font-bold text-ink">This is the first phase</h2>
        <p className="mt-3 text-base leading-relaxed text-muted">
          The example records and map coordinates are illustrative, not verified official village
          records. Once Supabase mode is enabled, asset records are stored persistently there.
        </p>
      </section>
    </div>
  );
}

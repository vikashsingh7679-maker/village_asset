export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <article className="card flex min-h-[8.5rem] flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <p className="text-base font-semibold text-muted">{label}</p>
        {Icon ? (
          <span className="rounded-xl bg-village-100 p-2 text-village-800">
            <Icon className="h-6 w-6" />
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-4xl font-bold tracking-tight text-ink">{value}</p>
      {hint ? <p className="mt-2 text-sm text-muted">{hint}</p> : null}
    </article>
  );
}

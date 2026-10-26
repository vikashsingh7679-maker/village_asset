const STYLES = {
  good: "bg-village-100 text-village-900",
  "needs-attention": "bg-amber-100 text-amber-950",
  "under-repair": "bg-sky-100 text-sky-950",
};

export default function StatusBadge({ status, label }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${STYLES[status] ?? "bg-slate-100 text-slate-800"}`}
    >
      {label}
    </span>
  );
}

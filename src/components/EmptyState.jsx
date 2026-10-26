export default function EmptyState({
  title = "Nothing to show yet",
  message = "Try a different search or filter, or come back later.",
  action = null,
}) {
  return (
    <div className="card flex flex-col items-start gap-3 border-dashed bg-village-50 p-8 text-left">
      <h3 className="text-xl font-bold text-ink">{title}</h3>
      <p className="max-w-xl text-base leading-relaxed text-muted">{message}</p>
      {action}
    </div>
  );
}

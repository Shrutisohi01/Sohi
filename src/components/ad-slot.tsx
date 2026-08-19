export function AdSlot({
  label = "Advertisement",
  className = "",
  height = "h-28",
}: {
  label?: string;
  className?: string;
  height?: string;
}) {
  return (
    <aside
      data-ad-slot
      aria-label={label}
      className={`flex ${height} items-center justify-center rounded-xl border border-dashed border-border bg-paper ${className}`}
    >
      <span className="eyebrow">{label}</span>
    </aside>
  );
}

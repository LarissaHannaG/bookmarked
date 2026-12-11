export function Progress({ read, total, label }: { read: number; total: number; label: string }) {
  const pct = total ? Math.round((read / total) * 100) : 0;
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={read}>
      <i style={{ width: `${pct}%` }} />
    </div>
  );
}

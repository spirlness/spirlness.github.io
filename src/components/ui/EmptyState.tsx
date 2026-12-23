export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="py-12 px-6 text-center border border-dashed border-border bg-surface/50 rounded-xl">
      <p className="text-ink-muted italic">{children}</p>
    </div>
  );
}

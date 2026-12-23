export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="py-12 px-6 text-center border border-dashed border-outline-subtle bg-surface-card/70 rounded-2xl">
      <p className="text-ink-muted italic">{children}</p>
    </div>
  );
}

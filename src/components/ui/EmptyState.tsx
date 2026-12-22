export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-outline-strong/70 bg-surface-card/70 px-6 py-12 text-center">
      <p className="font-sans text-sm text-stone-600">{children}</p>
    </div>
  );
}

export function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="status" className="rounded-lg border-s-4 border-left bg-surface px-5 py-4">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm leading-7 text-muted">{children}</p>
    </div>
  );
}

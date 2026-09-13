export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-line" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="h-28 animate-pulse rounded-2xl bg-line/70" />
        <div className="h-28 animate-pulse rounded-2xl bg-line/70" />
        <div className="h-28 animate-pulse rounded-2xl bg-line/70" />
      </div>
    </div>
  );
}

const PLACEHOLDER_CARDS = 8;

// Shown at once on navigation while the next page loads its data
export default function WorkspaceLoading() {
  return (
    <div role="status" aria-label="טוען" className="animate-shimmer">
      <div className="mb-5 border-b-2 border-ink pb-3">
        <div className="h-12 w-56 bg-mist" />
        <div className="mt-2 h-4 w-48 bg-mist" />
      </div>
      <div className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]">
        {Array.from({ length: PLACEHOLDER_CARDS }, (_, i) => (
          <div key={i} className="h-26 border-2 border-line bg-mist" />
        ))}
      </div>
    </div>
  );
}

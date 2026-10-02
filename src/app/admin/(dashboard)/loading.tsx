/** Admin route skeleton while server data loads. */
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="h-8 w-56 rounded bg-white" />
      <div className="mt-2 h-4 w-80 max-w-full rounded bg-white" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl border border-line bg-white" />
        ))}
      </div>
      <div className="mt-6 h-72 rounded-xl border border-line bg-white" />
    </div>
  );
}

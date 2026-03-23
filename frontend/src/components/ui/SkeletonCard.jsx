export function SkeletonCard() {
  return (
    <div className="card p-6 space-y-4">
      <div className="h-6 w-48 bg-slate-200 rounded animate-pulse" />
      <div className="space-y-3">
        <div className="h-3 w-full bg-slate-200 rounded animate-pulse" />
        <div className="h-3 w-5/6 bg-slate-200 rounded animate-pulse" />
        <div className="h-3 w-4/6 bg-slate-200 rounded animate-pulse" />
      </div>
    </div>
  )
}

export function SkeletonLine({ className = 'h-4 w-full' }: { className?: string }) {
  return <div className={`skeleton-shimmer rounded-lg ${className}`} aria-hidden="true" />;
}

export function CardSkeleton() {
  return (
    <div
      className="rounded-2xl bg-white p-6 sm:p-8 shadow-[var(--shadow-card)] border border-[#0A1F44]/8 space-y-4"
      role="status"
      aria-label="Loading content"
    >
      <SkeletonLine className="h-3 w-28" />
      <SkeletonLine className="h-6 w-2/3" />
      <div className="space-y-2.5 pt-2">
        <SkeletonLine className="h-4 w-full" />
        <SkeletonLine className="h-4 w-5/6" />
        <SkeletonLine className="h-4 w-4/6" />
      </div>
    </div>
  );
}

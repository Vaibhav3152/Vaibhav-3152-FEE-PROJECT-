export function SkeletonCard({ tall = false }) {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className={"skeleton skeleton--image" + (tall ? " skeleton--tall" : "")}></div>
      <div className="skeleton skeleton--line"></div>
      <div className="skeleton skeleton--line skeleton--short"></div>
    </div>
  );
}

export function SkeletonGrid({ count = 8, tall = false, label = "Loading..." }) {
  return (
    <div className="card-grid" role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} tall={tall} />
      ))}
    </div>
  );
}

export function SkeletonRows({ count = 5, label = "Loading..." }) {
  return (
    <div role="status" aria-busy="true" className="skeleton-rows">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton skeleton--row" aria-hidden="true"></div>
      ))}
    </div>
  );
}

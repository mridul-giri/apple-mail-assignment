const POINTS = "10,1.6 12.5,7.2 18.6,7.9 14.1,12 15.3,18 10,15 4.7,18 5.9,12 1.4,7.9 7.5,7.2";

export function Stars({ stars, size = 16 }: { stars: number; size?: number }) {
  return (
    <span role="img" aria-label={`${stars} of 5 stars`} className="inline-flex gap-0.5 align-middle">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
          <polygon points={POINTS} className={n <= stars ? "fill-star" : "fill-star-off"} />
        </svg>
      ))}
    </span>
  );
}

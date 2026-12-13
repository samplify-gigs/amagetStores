// Animated green checkmark with confetti.
// Uses the animation classes already in globals.css
// (success-pop, success-check, success-ring, confetti-piece).

const confetti = [
  { x: -96, y: -64, r: 220, d: 0.35, c: "#fc0056", round: false },
  { x: -64, y: -104, r: -160, d: 0.4, c: "#22c55e", round: true },
  { x: -20, y: -118, r: 180, d: 0.45, c: "#fbbf24", round: false },
  { x: 30, y: -112, r: -200, d: 0.38, c: "#fc0056", round: true },
  { x: 76, y: -86, r: 140, d: 0.5, c: "#22c55e", round: false },
  { x: 104, y: -40, r: -240, d: 0.42, c: "#fbbf24", round: true },
  { x: 108, y: 20, r: 200, d: 0.48, c: "#fc0056", round: false },
  { x: 84, y: 76, r: -120, d: 0.4, c: "#22c55e", round: true },
  { x: 36, y: 108, r: 260, d: 0.46, c: "#fbbf24", round: false },
  { x: -28, y: 106, r: -180, d: 0.36, c: "#fc0056", round: true },
  { x: -78, y: 82, r: 160, d: 0.44, c: "#22c55e", round: false },
  { x: -106, y: 30, r: -220, d: 0.5, c: "#fbbf24", round: true },
];

export default function SuccessIcon() {
  return (
    <div className="relative mx-auto flex size-24 items-center justify-center">
      <span
        aria-hidden="true"
        className="success-ring absolute inset-2 rounded-full bg-green-500/30"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {confetti.map((p, i) => (
          <span
            key={i}
            className={`confetti-piece absolute left-1/2 top-1/2 ${
              p.round ? "size-1.5 rounded-full" : "h-2 w-1.5 rounded-[2px]"
            }`}
            style={
              {
                backgroundColor: p.c,
                "--x": `${p.x}px`,
                "--y": `${p.y}px`,
                "--r": `${p.r}deg`,
                animationDelay: `${p.d}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="success-pop relative flex size-20 items-center justify-center rounded-full bg-green-100 ring-8 ring-green-50 dark:bg-green-500/15 dark:ring-green-500/10">
        <svg
          viewBox="0 0 24 24"
          className="size-10 text-green-600 dark:text-green-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path className="success-check" pathLength={1} d="M6 12.5l4 4L18 8" />
        </svg>
      </div>
    </div>
  );
}
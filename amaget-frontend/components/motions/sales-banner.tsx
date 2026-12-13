import Link from "next/link";

// TODO: point this at your real sale / deals page
const SHOP_HREF = "/";

function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`sale-twinkle pointer-events-none absolute fill-white ${className}`}
    >
      <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

// Five stacked "SALE" rows. Each row switches from outline to filled in turn.
// Colors come from --sale-fill / --sale-stroke so each card can set its own.
function SaleStack({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none font-black uppercase leading-[0.9] tracking-tight ${className}`}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="sale-row" style={{ "--i": i } as React.CSSProperties}>
          SALE
        </div>
      ))}
    </div>
  );
}

// Slow-drifting glow. Uses transform only, so it is cheap to animate.
function Glow({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`sale-blob pointer-events-none absolute rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.28),transparent_65%)] ${className}`}
    />
  );
}

/* ---------------- Mobile + tablet: one compact banner ---------------- */

export function SaleBannerMobile() {
  return (
    <section aria-label="50% off sale" className="px-4 py-4 sm:px-6 lg:hidden">
      <Link
        href={SHOP_HREF}
        className="group sale-rise relative flex min-h-[168px] items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#fc0056] via-[#e0004c] to-[#8a0030] p-5 shadow-lg shadow-[#fc0056]/25 sm:min-h-[200px] sm:p-8 md:min-h-[220px]"
      >
        <Glow className="-left-10 -top-16 size-56" />
        <Glow className="-bottom-20 right-10 size-52" />

        <Sparkle className="right-[38%] top-4 size-3" />
        <Sparkle className="bottom-5 left-[46%] size-2 [animation-delay:0.8s]" />
        <Sparkle className="right-6 top-3 size-2.5 [animation-delay:1.4s]" />

        {/* Text */}
        <div className="relative z-10 max-w-[62%]">
          <span className="inline-block rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white sm:text-xs">
            Today only
          </span>

          <h2 className="mt-2 text-white">
            <span className="block text-4xl font-black leading-none sm:text-6xl">
              50% OFF
            </span>
            <span className="mt-1 block text-sm font-extrabold uppercase tracking-wide sm:text-xl">
              — Sale Today!
            </span>
          </h2>

          <p className="mt-2 hidden max-w-xs text-sm text-white/85 sm:block">
            Don&apos;t miss out on our incredible deals!
          </p>

          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#fc0056] shadow-md transition-all group-hover:gap-2.5 sm:text-sm">
            Shop Now <Arrow />
          </span>
        </div>

        {/* Decorative stacked SALE, clipped by the banner */}
        <SaleStack
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[32px] sm:right-6 sm:text-[40px] md:text-[46px]"
        />
      </Link>
    </section>
  );
}

/* ---------------- Desktop: three promo cards ---------------- */

const card =
  "group sale-rise relative flex h-[260px] overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:shadow-2xl xl:h-[290px] xl:p-8 2xl:h-[320px]";

const sheen =
  "pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 transition-transform duration-700 group-hover:translate-x-[450%]";

export function SaleCardsDesktop() {
  return (
    <section aria-label="Sale promotions" className="hidden bg-secondary lg:block">
      <div className="mx-auto grid max-w-[1400px] grid-cols-[1.5fr_1fr_1fr] gap-4 px-8 py-6 xl:gap-5">
        {/* 1. Main: 50% OFF (most prominent) */}
        <Link
          href={SHOP_HREF}
          className={`${card} items-center bg-gradient-to-br from-[#fc0056] via-[#e0004c] to-[#8a0030] shadow-lg shadow-[#fc0056]/25`}
        >
          <Glow className="-left-16 -top-24 size-80" />
          <Glow className="-bottom-28 left-1/3 size-72" />
          <span className={`${sheen} bg-white/20`} aria-hidden="true" />
          <Sparkle className="left-[48%] top-6 size-4" />
          <Sparkle className="bottom-8 left-[40%] size-2.5 [animation-delay:0.9s]" />
          <Sparkle className="right-8 top-5 size-3 [animation-delay:1.5s]" />

          <div className="relative z-10 max-w-[60%]">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white">
              Today only
            </span>
            <h2 className="mt-3 text-white">
              <span className="block text-6xl font-black leading-none xl:text-7xl 2xl:text-8xl">
                50% OFF
              </span>
              <span className="mt-2 block text-xl font-extrabold uppercase tracking-wide xl:text-2xl">
                — Sale Today!
              </span>
            </h2>
            <p className="mt-3 text-sm text-white/85 xl:text-base">
              Don&apos;t miss out on our incredible deals!
            </p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#fc0056] shadow-md transition-all group-hover:gap-3">
              Shop Now <Arrow />
            </span>
          </div>

          <SaleStack className="absolute right-6 top-1/2 -translate-y-1/2 text-[44px] xl:right-10 xl:text-[52px] 2xl:text-[60px]" />
        </Link>

        {/* 2. Dark card */}
        <Link
          href={SHOP_HREF}
          className={`${card} flex-col justify-between bg-gradient-to-br from-[#2f3a42] to-[#161c21] text-white`}
        >
          <div
            aria-hidden="true"
            className="sale-blob pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[radial-gradient(circle,rgba(252,0,86,0.45),transparent_65%)]"
          />
          <span className={`${sheen} bg-white/10`} aria-hidden="true" />
          <Sparkle className="right-8 top-8 size-3" />
          <Sparkle className="bottom-16 right-14 size-2 [animation-delay:1s]" />

          <div className="relative z-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#fc0056]">
              Hot deals
            </span>
            <h3 className="mt-2 text-xl font-extrabold leading-tight xl:text-2xl">
              Incredible deals, today only
            </h3>
            <p className="mt-2 text-sm text-white/70">
              Don&apos;t miss out. Grab yours before they&apos;re gone.
            </p>
          </div>

          <span className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full bg-[#fc0056] px-5 py-2.5 text-sm font-bold text-white transition-all group-hover:gap-3">
            Shop Now <Arrow />
          </span>
        </Link>

        {/* 3. Light card with red outline SALE (like the white reference) */}
        <Link
          href={SHOP_HREF}
          style={
            {
              "--sale-fill": "#fc0056",
              "--sale-stroke": "rgba(252,0,86,0.55)",
            } as React.CSSProperties
          }
          className={`${card} flex-col justify-between border border-[#fc0056]/15 bg-white`}
        >
          <span className={`${sheen} bg-[#fc0056]/10`} aria-hidden="true" />
          <SaleStack className="absolute -right-2 top-1/2 -translate-y-1/2 text-[44px] opacity-90 xl:text-[52px] 2xl:text-[60px]" />

          <div className="relative z-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#fc0056]">
              Limited time
            </span>
            <h3 className="mt-2 max-w-[60%] text-xl font-extrabold leading-tight text-[#252E35] xl:text-2xl">
              Sale Today!
            </h3>
          </div>

          <span className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border-2 border-[#fc0056] px-5 py-2 text-sm font-bold text-[#fc0056] transition-all group-hover:gap-3 group-hover:bg-[#fc0056] group-hover:text-white">
            Shop Now <Arrow />
          </span>
        </Link>
      </div>
    </section>
  );
}
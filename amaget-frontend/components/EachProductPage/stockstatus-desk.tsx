export function StockStatus({
  inStock,
  size = "sm",
}: {
  inStock: boolean | null;
  size?: "sm" | "lg";
}) {
  const isLg = size === "lg";

  

  if (inStock) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-full ${
          isLg ? "bg-emerald-50 px-3 py-1.5" : ""
        }`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span
          className={`font-bold text-emerald-600 tracking-wide ${
            isLg ? "text-sm" : "text-[12.5px]"
          }`}
        >
          In Stock
        </span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full ${
        isLg ? "bg-orange-50 px-3 py-1.5" : ""
      }`}
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
      </span>
      <span
        className={`font-bold tracking-wide text-orange-600 ${
          isLg ? "text-sm" : "text-[12.5px]"
        }`}
      >
        Confirm Availability
      </span>
    </div>
  );
}

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CategoriesForSidebar, TRENDING } from "@/db/mock";

export function CategorySidebar({ children }: { children?: React.ReactNode }) {
  return (
    <aside className="hidden lg:block w-[220px] xl:w-[260px] shrink-0 bg-secondary p-2 rounded-xl">
      <div className="sticky top-6 space-y-5">
        <div>
          <h2 className="text-[12px] font-bold ml-2 text-gray-400 uppercase tracking-wide mb-2">
            Categories
          </h2>
          <ul className="space-y-1">
            {CategoriesForSidebar.map((c) => (
              <li key={c.label}>
                <Link
                  href={c.href}
                  className="flex items-center justify-between text-[13px] py-1.5 px-2 rounded-l font-semibold text-gray-400 hover:bg-gray-50"
                >
                  {c.label}
                  <ChevronRight size={12} className="text-gray-300" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[12px] font-bold text-gray-400 uppercase tracking-wide mb-2">
            Trending
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {TRENDING.map((t) => (
              <span
                key={t}
                className="text-[11px] text-gray-600 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {children}
      </div>
    </aside>
  );
}

"use client";

import { AmagetLogo } from "@/components-utils/Navbar/amagetLogo";
import {
  CategoriesForSidebar,
  NavBarprops,
  NavLinksForSidebar,
} from "@/db/mock";
import Link from "next/link";
import { useAuth } from "@/components/Auth/context/AuthContext";

export function Overlay({ open, setOpenAction }: NavBarprops) {
  return (
    <div
      className={`fixed inset-0 lg:hidden z-60 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}   bg-black/55 backdrop-blur-xs`}
      onClick={() => setOpenAction(false)}
    />
  );
}

export function SideBar({ open, setOpenAction }: NavBarprops) {
  const { user, isAuthenticated, isLoading, refreshUser, logout } = useAuth();

  async function handleSignOut() {
    // TODO: call your backend logout endpoint here so it clears the cookie, e.g.
    //   await fetch(`${process.env.NEXT_PUBLIC_BASEURL}/auth/logout`, {
    //     method: "POST",
    //     credentials: "include",
    //   });

    await refreshUser(); // /auth/me now fails, so the context sets user to null
    setOpenAction(false);
  }

  const fullName = user ? `${user.first_name} ${user.last_name}`.trim() : "";
  const initials = user
    ? `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase()
    : "";
  return (
    <aside
      className={`fixed top-0 left-0 h-screen w-64 bg-[#252E35] z-70 flex flex-col lg:hidden ${open ? "translate-x-0" : "-translate-x-full"} transition-transform ease-in-out duration-200`}
    >
      <div className="flex items-center justify-between px-6 py-7 border-b border-white/[0.06]">
        <span className="font-bold text-xl tracking-tight text-[#f5f0e8]">
          <AmagetLogo />
        </span>
        <button
          className="w-9 h-9 rounded-full border border-white/10 text-[#999] flex items-center justify-center hover:bg-[#e85d2f]/15 hover:border-[#e85d2f] hover:text-[#e85d2f] transition-all duration-200"
          onClick={() => setOpenAction(false)}
        >
          ✕
        </button>
      </div>

      {/* Nav Links */}
      <nav className="px-4 py-5 border-b border-white/[0.06] space-y-1">
        {NavLinksForSidebar.map(({ icon: Icon, label, href }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#aaa] text-[13.5px] font-medium hover:bg-white/[0.05] hover:text-[#f5f0e8] transition-all duration-200"
          >
            <Icon className="text-[15px] opacity-70" />

            {label}
          </Link>
        ))}
      </nav>

      {/* Categories */}
      <div className="flex-1 overflow-auto px-4 py-5 scroll">
        <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#555] px-3 mb-3">
          Product Categories
        </p>

        {CategoriesForSidebar.map(({ icon: Icon, label, href }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl border border-transparent mb-0.5 hover:bg-white/[0.04] hover:border-white/[0.06] group transition-all duration-200"
          >
            <Icon className="w-9 h-9 rounded-lg bg-white/[0.06] flex items-center justify-center text-[17px] text-[#bbb] shrink-0 group-hover:bg-[#e85d2f]/15 group-hover:text-[#fc0056] transition-all duration-200" />
            <span className="text-[13.5px] font-medium text-[#ccc] group-hover:text-[#f5f0e8] transition-colors duration-200">
              {label}
            </span>
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/[0.06] flex items-center gap-3 min-h-[72px]">
        {isLoading ? (
          // Placeholder with the same height, so nothing jumps
          <div className="flex flex-1 items-center gap-3 animate-pulse">
            <div className="size-9 rounded-full bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 rounded bg-white/10" />
              <div className="h-2.5 w-32 rounded bg-white/10" />
            </div>
          </div>
        ) : isAuthenticated && user ? (
          <>
            <div className="relative shrink-0">
              <div className="flex size-9 items-center justify-center rounded-full bg-[#fc0056] text-xs font-bold text-white">
                {initials}
              </div>
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 flex size-3.5 items-center justify-center rounded-full bg-green-500 ring-2 ring-[#252E35]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-2 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-[#e0dbd3] truncate">
                {fullName || "My account"}
              </p>
              <p className="text-[11px] text-[#777] mt-0.5 truncate">
                {user.email}
              </p>
            </div>

            <button
              type="button"
              onClick={logout}
              className="text-[13px] text-[#777] hover:text-[#fc0056] transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <p className="flex-1 text-[13px] text-[#aaa]">Welcome, guest</p>
            <Link
              href="/login"
              onClick={() => setOpenAction(false)}
              className="rounded-lg bg-[#fc0056] px-3 py-1.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              Sign in
            </Link>
          </>
        )}
      </div>
    </aside>
  );
}

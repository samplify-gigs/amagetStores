"use client";

import { UserIcon } from "@/components-utils/Navbar/UserIcon";
import { IoCartOutline } from "react-icons/io5";
import Link from "next/link";
import { NavHamburger } from "@/components-utils/Navbar/NavHamburger";
import { AmagetLogo } from "@/components-utils/Navbar/amagetLogo";
import { CiSearch } from "react-icons/ci";
import { NavSearch } from "@/components-utils/Navbar/Navseach";
import { IoIosCall } from "react-icons/io";
import { MdOutlineEmail } from "react-icons/md";
import { FaLocationDot } from "react-icons/fa6";
import { useEffect, useRef, useState } from "react";
import { Overlay, SideBar } from "../Sidebar/sidebar";
import { useDebounce } from "@/Helper-functions/useDebounce";
import { SearchDropDown } from "./searchDropdown";
import { useCart } from "@/components-utils/cart/items-to-cart";
import { IoLogOutOutline } from "react-icons/io5";
import { useAuth } from "@/components/Auth/context/AuthContext";
import { useRouter } from "next/navigation";

type Products = {
  legacy_product_id: number | string;
  name: string;
  slug?: string;
  cat_name?: string;
};

function ProfileBadge({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const loggedIn = !isLoading && isAuthenticated;

  return (
    <span
      className={`relative inline-flex rounded-full transition-all duration-300 ${
        loggedIn
          ? "shadow-[0_0_10px_rgba(255,255,255,0.35)] hover:scale-105"
          : ""
      }`}
    >
      {children}

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-1 -top-1 flex size-3.5 items-center justify-center rounded-full bg-green-500 text-white shadow-sm ring-2 ring-primary transition-all duration-300 ease-out ${
          loggedIn ? "scale-100 opacity-100" : "scale-0 opacity-0"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>

      {loggedIn && <span className="sr-only">Signed in</span>}
    </span>
  );
}

function LogoutButton({ showLabel = false }: { showLabel?: boolean }) {
  const { isAuthenticated, isLoading, refreshUser } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  if (isLoading || !isAuthenticated) return null;

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      // TODO: call your backend logout endpoint here so it clears the auth
      // cookie, e.g.
      //   await fetch(`${process.env.NEXT_PUBLIC_BASEURL}/auth/logout`, {
      //     method: "POST",
      //     credentials: "include",
      //   });

      // Re-checks /auth/me. Once the cookie is gone it fails, so the context
      // sets user to null and the navbar returns to the logged-out look.
      await refreshUser();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loggingOut}
      aria-label="Log out"
      className="flex h-10 items-center gap-2 whitespace-nowrap rounded-lg px-2.5 text-sm text-secondary/90 transition-colors hover:bg-white/15 active:bg-white/25 disabled:opacity-60 cursor-pointer"
    >
      <IoLogOutOutline size={22} />
      {showLabel && <span>{loggingOut ? "Logging out..." : "Logout"}</span>}
    </button>
  );
}

export function Navbar() {
  const [open, setOpenAction] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchStatus, setSearchStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [searchData, setSearchData] = useState<Products[]>([]);
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);
  const debouncedValue = useDebounce(searchInput, 500);
  const { cart, loading } = useCart();
  const baseUrl = process.env.NEXT_PUBLIC_BASEURL;
  const items = cart;

  const closeSearch = () => {
    setSearchInput("");
    setSearchStatus("idle");
    setSearchData([]);
  };

  const handlesearch = (value: string) => {
    setSearchInput(value);
  };

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) return;

    router.push(`/search?q=${encodeURIComponent(q)}`);
    closeSearch(); // hides the dropdown
    (document.activeElement as HTMLElement | null)?.blur();
  }

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    const setNavHeight = () => {
      document.documentElement.style.setProperty(
        "--nav-height",
        `${el.offsetHeight}px`,
      );
    };

    setNavHeight();
    const observer = new ResizeObserver(setNavHeight);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!debouncedValue.trim()) {
      setSearchStatus("idle");
      setSearchData([]);
      return;
    }
    const controller = new AbortController();
    async function fetchSearchedItems() {
      setSearchStatus("loading");
      try {
        const result = await fetch(
          `${baseUrl}/global-item-search/search-products`,
          {
            method: "POST",
            headers: {
              "content-Type": "application/json",
            },
            body: JSON.stringify({ searchQuery: debouncedValue }),
            signal: controller.signal,
          },
        );

        if (!result.ok) {
          throw new Error(`Server responded ${result.status}`);
        }

        const data = await result.json();
        if (!Array.isArray(data)) {
          throw new Error("Unexpected response shape");
        }

        setSearchData(data);
        setSearchStatus("success");
      } catch (err) {
        if ((err as any).name === "AbortError") return;
        console.error("fetching search error:", err);
        setSearchData([]);
        setSearchStatus("error");
      }
    }

    fetchSearchedItems();
    return () => controller.abort();
  }, [debouncedValue, baseUrl]);

  return (
    <nav ref={navRef} className="w-full fixed z-50">
      {/** top bar for lg */}
      <div className=" hidden lg:flex gap-4 w-full bg-secondary border-b border-gray-200 shadow-lg justify-center text-gray-600 p-2 text-xs items-center">
        <div className="flex gap-4 items-center">
          <div className="flex gap-1 items-center ml-3">
            <IoIosCall size={12} className="text-[#fc0056] ml-8" />
            <span>+2349062020093</span>
          </div>

          <div className="flex items-center gap-2">
            <MdOutlineEmail size={12} className="text-[#fc0056]" />
            <span>sales@amaget.com</span>
          </div>
        </div>
        <div className="flex items-center gap-2 px-2 border-r border-primary">
          <FaLocationDot size={12} className="text-[#fc0056]" />
          <span>Ikeja Lagos</span>
        </div>
        <div className="flex items-center gap-2 px-2 border-r border-primary">
          <span>Lekki Lagos</span>
        </div>

        <div className="flex items-center gap-2 px-2">
          <span>Wuse 2 Abuja</span>
        </div>
      </div>
      <div className="bg-primary w-full shadow-xs md:p-3">
        {/** mobile layout */}
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative flex items-center"
        >
          <div className=" flex justify-between items-center px-4 pt-3 pb-2 sm:hidden md:hidden lg:hidden">
            {/** top left side for mobile */}
            <div className="flex items-center gap-1 justify-center">
              <NavHamburger open={open} setOpenAction={setOpenAction} />
              <AmagetLogo />
            </div>

            {/* top right side for mobile */}
            <div className="flex items-center gap-2">
              {/* User */}
              <Link
                href="/profile"
                className="relative flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/15 active:bg-white/25 transition-colors"
              >
                <ProfileBadge>
                  <UserIcon className="h-5 w-5 cursor-pointer text-secondary" />
                </ProfileBadge>
              </Link>

              <LogoutButton />

              {/* Cart */}
              <Link
                href="/cart"
                className="relative flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/15 active:bg-white/25 transition-colors"
              >
                <IoCartOutline
                  size={22}
                  className="cursor-pointer text-secondary"
                />

                <span className="absolute top-0 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                  {loading ? "" : items.length}
                </span>
              </Link>
            </div>
          </div>
          {/** search for mobile */}
          <div className="px-4 pb-3.5 sm:hidden md:hidden lg:hidden">
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-gray-400 pointer-events-none">
                <CiSearch size={20} />
              </span>
              <NavSearch
                value={searchInput}
                onChange={(value) => handlesearch(value)}
              />
              {searchInput.trim() && (
                <SearchDropDown
                  query={searchInput}
                  products={searchData}
                  status={searchStatus}
                  onSelect={closeSearch}
                />
              )}
            </div>
          </div>
        </form>

        {/** tablet layout */}
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative flex items-center flex-1 max-w-2xl mx-auto"
        >
          <NavHamburger size={21} open={open} setOpenAction={setOpenAction} />
          <AmagetLogo
            width={110}
            height={36}
            className="h-8 w-auto object-contain flex-shrink-0 drop-shadow-md"
          />
          {/* middle side for tabs */}

          <div className="relative flex items-center flex-1 max-w-2xl mx-auto">
            <span className="absolute right-3.5 text-gray-400 pointer-events-none">
              <CiSearch size={20} />
            </span>
            <NavSearch
              value={searchInput}
              onChange={(value) => handlesearch(value)}
            />

            {searchInput.trim() && (
              <SearchDropDown
                query={searchInput}
                products={searchData}
                status={searchStatus}
                onSelect={closeSearch}
              />
            )}
          </div>

          {/* right side for tabs*/}

          <div className="flex items-center gap-1 flex-shrink-0">
            <Link href="/profile">
              <ProfileBadge>
                <UserIcon />
              </ProfileBadge>
            </Link>
            <Link href="/cart" className="relative">
              <button className="p-2 rounded-lg hover:bg-white/15 active:bg-white/25 transition-colors cursor-pointer">
                <IoCartOutline size={22} />
              </button>

              <span className="absolute top-0 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                {loading ? "" : items.length}
              </span>
            </Link>
            <LogoutButton />
          </div>
        </form>

        {/** Desktop layout */}

        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative flex items-center w-full max-w-3xl shadow-sm shadow-[#e0004c]"
        >
          {/* left side for desktop */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <AmagetLogo
              width={140}
              height={44}
              className="h-auto w-auto object-contain flex-shrink-0 drop-shadow-md"
            />
          </div>

          {/* middle side for desktop */}
          <div className="relative flex items-center w-full max-w-3xl shadow-sm shadow-[#e0004c] ">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-semibold pointer-events-none">
              <CiSearch size={22} />
            </span>
            <NavSearch
              value={searchInput}
              onChange={(value) => handlesearch(value)}
              className="w-full bg-white text-black text-sm placeholder-gray-400
              pl-10 pr-4 py-2.5 rounded-xl
              focus:outline-none 
              shadow-inner transition-all border-3 border-white"
            />

            <button
              type="submit"
              aria-label="Search"
              className="absolute right-0 top-0 bottom-0 bg-primary scale-97 px-5 py-2.5 rounded-xl transition-all duration-150 flex items-center justify-center cursor-pointer text-secondary font-semibold hover:brightness-95 active:scale-95"
            >
              Search
            </button>

            {searchInput.trim() && (
              <SearchDropDown
                query={searchInput}
                products={searchData}
                status={searchStatus}
                onSelect={closeSearch}
              />
            )}
          </div>

          {/* right side for desktop */}

          <div className="flex gap-4 items-center mr-4">
            <div className="flex gap-3 items-center">
              <span className="text-secondary/90">Account</span>
              <Link href="/profile">
                <ProfileBadge>
                  <UserIcon className="text-secondary/90" />
                </ProfileBadge>
              </Link>
            </div>

            <Link href="/cart" className="relative">
              <button className="p-2 rounded-lg hover:bg-white/15 active:bg-white/25 transition-colors mr-4np cursor-pointer">
                <IoCartOutline size={22} className="text-secondary/90" />
              </button>
              <span className="absolute top-0 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                {loading ? "" : items.length}
              </span>
            </Link>

            <LogoutButton showLabel />
          </div>
        </form>
      </div>

      {open && (
        <>
          <Overlay open={open} setOpenAction={setOpenAction} />
          <SideBar open={open} setOpenAction={setOpenAction} />
        </>
      )}
    </nav>
  );
}

"use client";

import { useState } from "react";
import {
  LuArrowLeft,
  LuChevronRight,
  LuLayoutDashboard,
  LuLock,
  LuLogOut,
  LuMapPin,
  LuPackage,
  LuUser,
} from "react-icons/lu";
import { mockUser } from "@/db/profile";
import {
  Addresses,
  ChangePassword,
  Orders,
  Overview,
  PersonalInfo,
  type SectionId,
} from "@/components/profile/profile";

const navItems = [
  {
    id: "overview",
    label: "Overview",
    hint: "Your account at a glance",
    icon: LuLayoutDashboard,
  },
  {
    id: "personal",
    label: "Personal Information",
    hint: "Name, email and phone",
    icon: LuUser,
  },
  {
    id: "orders",
    label: "My Orders",
    hint: "Track and review your orders",
    icon: LuPackage,
  },
  {
    id: "addresses",
    label: "Saved Addresses",
    hint: "Manage delivery addresses",
    icon: LuMapPin,
  },
  {
    id: "password",
    label: "Change Password",
    hint: "Keep your account secure",
    icon: LuLock,
  },
] as const;

// Applied to whichever panel is off-screen on mobile/tablet. It hides it from
// keyboard and screen readers and collapses its height once the slide ends
// (the 300ms delay), so the page never keeps the hidden panel's height.
// The lg: classes switch all of this off on desktop.
const hiddenOnMobile =
  "invisible max-h-0 overflow-hidden [transition:visibility_0s_linear_300ms,max-height_0s_linear_300ms] lg:visible lg:max-h-none lg:overflow-visible lg:transition-none";

export default function AccountPage() {
  const [active, setActive] = useState<SectionId>("overview");
  // Mobile/tablet only: false = show the menu, true = show the selected page
  const [showContent, setShowContent] = useState(false);

  const current = navItems.find((n) => n.id === active)!;
  const initials = `${mockUser.firstName[0]}${mockUser.lastName[0]}`;

  function scrollTopOnMobile() {
    if (window.innerWidth < 1024) window.scrollTo({ top: 0 });
  }

  function openSection(id: SectionId) {
    setActive(id);
    setShowContent(true);
    scrollTopOnMobile();
  }

  function goBack() {
    setShowContent(false);
    scrollTopOnMobile();
  }

  return (
    <main className="min-h-screen bg-secondary pb-12 pt-[calc(var(--nav-height,7rem)+1.5rem)]">
      <div className="mx-auto max-w-[1280px] lg:px-8">
        {/* Clips the slide on mobile; on lg it becomes the two-column grid */}
        <div className="overflow-hidden lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8 lg:overflow-visible xl:grid-cols-[300px_minmax(0,1fr)]">
          {/* Sliding track. On lg it disappears (contents) so the panels become grid columns */}
          <div
            className={`flex transition-transform duration-300 ease-out motion-reduce:transition-none lg:contents ${
              showContent ? "-translate-x-full" : ""
            }`}
          >
            {/* ---------- Panel 1: menu (mobile) / sidebar (desktop) ---------- */}
            <aside
              className={`w-full shrink-0 px-4 sm:px-6 lg:sticky lg:top-[calc(var(--nav-height,7rem)+1.5rem)] lg:w-auto lg:self-start lg:px-0 ${
                showContent ? hiddenOnMobile : ""
              }`}
            >
              <h1 className="mb-4 text-2xl font-bold lg:hidden">My Account</h1>

              <div className="rounded-2xl border border-black/10 bg-card p-3 shadow-sm">
                {/* Profile header */}
                <div className="flex items-center gap-3 p-2 pb-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#8a0030] text-lg font-bold text-white">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold">
                      {mockUser.firstName} {mockUser.lastName}
                    </p>
                    <p className="truncate text-sm text-foreground/60">
                      {mockUser.email}
                    </p>
                  </div>
                </div>

                <nav
                  aria-label="Account"
                  className="space-y-1 border-t border-black/10 pt-3"
                >
                  {navItems.map(({ id, label, hint, icon: Icon }) => {
                    const isActive = active === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => openSection(id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                          isActive
                            ? "hover:bg-black/5 lg:bg-primary lg:text-white lg:shadow-md lg:shadow-primary/25 lg:hover:bg-primary"
                            : "hover:bg-black/5"
                        }`}
                      >
                        <span
                          className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors lg:size-9 ${
                            isActive ? "lg:bg-white/20 lg:text-white" : ""
                          }`}
                        >
                          <Icon size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">
                            {label}
                          </span>
                          <span className="block truncate text-xs text-foreground/60 lg:hidden">
                            {hint}
                          </span>
                        </span>
                        <LuChevronRight className="shrink-0 text-foreground/40 lg:hidden" />
                      </button>
                    );
                  })}
                </nav>

                <div className="mt-2 border-t border-black/10 pt-2">
                  {/* TODO: call your logout logic here */}
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:hover:bg-red-500/10"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 lg:size-9">
                      <LuLogOut size={18} />
                    </span>
                    <span className="text-sm font-semibold">Logout</span>
                  </button>
                </div>
              </div>
            </aside>

            {/* ---------- Panel 2: selected page ---------- */}
            <section
              className={`w-full shrink-0 px-4 sm:px-6 lg:w-auto lg:px-0 ${
                showContent ? "" : hiddenOnMobile
              }`}
            >
              {/* Mobile/tablet header with Back */}
              <div className="mb-4 flex items-center gap-3 lg:hidden">
                <button
                  type="button"
                  onClick={goBack}
                  aria-label="Back to account menu"
                  className="flex size-10 items-center justify-center rounded-full border border-black/10 bg-card transition hover:bg-background focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <LuArrowLeft size={20} />
                </button>
                <h1 className="text-xl font-bold">{current.label}</h1>
              </div>

              {/* Desktop heading */}
              <div className="mb-5 hidden lg:block">
                <h1 className="text-2xl font-bold xl:text-3xl">
                  {current.label}
                </h1>
                <p className="mt-1 text-sm text-foreground/60">
                  {current.hint}
                </p>
              </div>

              {/* key re-triggers the fade when the section changes */}
              <div key={active} className="fade-up">
                {active === "overview" && <Overview onNavigate={openSection} />}
                {active === "personal" && <PersonalInfo />}
                {active === "orders" && <Orders />}
                {active === "addresses" && <Addresses />}
                {active === "password" && <ChangePassword />}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { IoChevronForward } from "react-icons/io5";

type Crumb = { label: string; href: string };

export function BreadCrumbs({ items }: { items: Crumb[] }) {
  const listRef = useRef<HTMLOListElement>(null);

  // Skip empty labels (your loading state passes "" for the product name)
  const crumbs = items.filter((item) => item.label);

  // When the trail is longer than the screen, scroll to the end so the
  // current page is always visible; the person can scroll back left.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [crumbs.length]);

  return (
    // Same width rules as the product card wrapper:
    // mx-auto max-w-7xl px-6 lg:px-8 xl:max-w-6xl
    <nav
      aria-label="Breadcrumb"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 xl:max-w-6xl"
    >
      <ol
        ref={listRef}
        className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap py-3 text-sm text-gray-500 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <li
              key={`${crumb.href}-${i}`}
              className="flex shrink-0 items-center gap-1.5"
            >
              {i > 0 && (
                <IoChevronForward
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-gray-300"
                />
              )}

              {isLast ? (
                <span
                  aria-current="page"
                  title={crumb.label}
                  className="block max-w-[16rem] truncate font-medium text-gray-900 sm:max-w-[26rem] lg:max-w-[34rem]"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  title={crumb.label}
                  className="block max-w-[11rem] truncate transition-colors hover:text-primary sm:max-w-[16rem] lg:max-w-[20rem]"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

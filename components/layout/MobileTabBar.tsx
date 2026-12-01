"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Bookmark, User } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { usePins } from "@/lib/pins";

const ITEMS = [
  { href: "/", icon: Home, en: "Home", bn: "হোম" },
  { href: "/marketplace", icon: Search, en: "Search", bn: "খুঁজুন" },
  { href: "/pin-board", icon: Bookmark, en: "Saved", bn: "সেভ" },
  { href: "/auth", icon: User, en: "Account", bn: "অ্যাকাউন্ট" },
] as const;

export function MobileTabBar() {
  const pathname = usePathname();
  const { locale, user } = useApp();
  const { pins } = usePins();

  if (
    pathname?.startsWith("/workspace") ||
    pathname?.startsWith("/pitch-deck") ||
    pathname?.startsWith("/docs/admin") ||
    /^\/marketplace\/[^/]+$/.test(pathname ?? "")
  ) {
    return null;
  }

  return (
    <nav className="mobile-tabbar" aria-label={locale === "bn" ? "মোবাইল নেভিগেশন" : "Mobile navigation"}>
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
          >
            <span className="relative">
              <Icon aria-hidden="true" />
              {item.href === "/pin-board" && pins.length > 0 && (
                <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[9px] font-bold text-white">
                  {pins.length}
                </span>
              )}
            </span>
            <span>{locale === "bn" ? item.bn : item.en}</span>
          </Link>
        );
      })}
    </nav>
  );
}

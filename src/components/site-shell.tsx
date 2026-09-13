"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Activity, LayoutDashboard, LogOut, Menu, TrendingUp, UserRound, X } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/lib/app-context";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/login", label: "Login" },
];

const appLinks = [
  { href: "/dashboard", label: "Plan", icon: LayoutDashboard },
  { href: "/progress", label: "Progress", icon: TrendingUp },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { ready, email, profile, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const authed = Boolean(email);
  const isAuthPage = pathname === "/login";

  useEffect(() => {
    if (!ready) return;
    const protectedRoutes = ["/profile", "/dashboard", "/progress"];
    if (!email && protectedRoutes.includes(pathname)) {
      router.replace("/login");
      return;
    }
    if (email && pathname === "/login") {
      router.replace(profile ? "/dashboard" : "/profile");
      return;
    }
    if (email && !profile && (pathname === "/dashboard" || pathname === "/progress")) {
      router.replace("/profile");
    }
  }, [ready, email, profile, pathname, router]);

  return (
    <div className="min-h-full flex flex-col">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href={authed ? "/dashboard" : "/"} className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-background">
              <Activity className="h-4 w-4" aria-hidden />
            </span>
            FitPath
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {(authed ? appLinks : publicLinks).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  pathname === link.href ? "bg-card text-accent" : "text-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {authed ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="ml-2 inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-foreground"
              >
                <LogOut className="h-3.5 w-3.5" /> Log out
              </button>
            ) : null}
          </nav>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg border border-line md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {open ? (
          <div className="border-t border-line px-4 py-3 md:hidden">
            {(authed ? appLinks : publicLinks).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-2 py-2 text-sm hover:bg-card"
              >
                {link.label}
              </Link>
            ))}
            {authed ? (
              <button
                type="button"
                className="mt-1 block w-full rounded-lg px-2 py-2 text-left text-sm text-muted"
                onClick={() => {
                  setOpen(false);
                  logout();
                  router.push("/");
                }}
              >
                Log out
              </button>
            ) : null}
          </div>
        ) : null}
      </header>
      <main className={`flex-1 ${isAuthPage ? "" : ""}`}>{children}</main>
      {authed ? (
        <nav
          className="sticky bottom-0 z-20 grid grid-cols-3 border-t border-line bg-background/95 backdrop-blur md:hidden"
          aria-label="Mobile"
        >
          {appLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex flex-col items-center gap-1 py-2 text-[11px] ${active ? "text-accent" : "text-muted"}`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}

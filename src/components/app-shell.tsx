import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Compass, Heart, Landmark, SunMedium, Users } from "lucide-react";
import { SettingsButton, SettingsMenu } from "@/components/settings-menu";
import { noteSectionChange, type AdSection } from "@/lib/ads";
import { useApplyPrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

const TABS: {
  to: "/" | "/theory" | "/people" | "/poems" | "/fengshui" | "/health";
  label: string;
  icon: typeof Landmark;
  section: AdSection;
  match: (p: string) => boolean;
}[] = [
  { to: "/", label: "Today", icon: SunMedium, section: "home", match: (p) => p === "/" },
  {
    to: "/theory",
    label: "Theory",
    icon: Landmark,
    section: "theory",
    match: (p) => p === "/theory" || p === "/guide",
  },
  {
    to: "/people",
    label: "People",
    icon: Users,
    section: "people",
    match: (p) =>
      p === "/people" ||
      p.startsWith("/chart") ||
      p.startsWith("/cast") ||
      p.startsWith("/compare") ||
      p.startsWith("/days") ||
      p.startsWith("/match"),
  },
  { to: "/poems", label: "Poems", icon: BookOpen, section: "poems", match: (p) => p.startsWith("/poems") },
  {
    to: "/fengshui",
    label: "Feng Shui",
    icon: Compass,
    section: "fengshui",
    match: (p) => p.startsWith("/fengshui"),
  },
  { to: "/health", label: "Body", icon: Heart, section: "body", match: (p) => p.startsWith("/health") },
];

function sectionOf(pathname: string): AdSection | null {
  return TABS.find((tab) => tab.match(pathname))?.section ?? null;
}

function backFor(pathname: string): { to: "/" | "/people" | "/poems"; label: string } | null {
  if (pathname.startsWith("/poems/") && pathname !== "/poems/") {
    return { to: "/poems", label: "Poems" };
  }
  if (pathname.startsWith("/chart") || pathname === "/cast" || pathname === "/compare") {
    return { to: "/people", label: "People" };
  }
  if (pathname.startsWith("/days") || pathname.startsWith("/match")) {
    return { to: "/", label: "Today" };
  }
  if (pathname === "/privacy" || pathname === "/terms") {
    return { to: "/", label: "Today" };
  }
  return null;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const back = backFor(pathname);
  const seen = useRef<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useApplyPrefs();

  useEffect(() => {
    if (seen.current === pathname) return;
    seen.current = pathname;
    noteSectionChange(sectionOf(pathname));
  }, [pathname]);

  return (
    <div className="app-shell relative flex w-full flex-col bg-bg">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-64 shell-glow"
      />
      <div className="app-main relative mx-auto flex w-full max-w-3xl flex-col px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
        <div className="shell-chrome mb-3 flex min-h-12 flex-wrap items-center gap-2">
          {back ? (
            <Link
              to={back.to}
              className="inline-flex min-h-12 min-w-0 items-center rounded-md px-1 text-sm text-muted hover:text-fg"
            >
              Back to {back.label}
            </Link>
          ) : (
            <Link to="/" className="inline-flex min-h-12 items-center font-serif text-2xl leading-none tracking-tight">
              Wuxing
            </Link>
          )}
          <div className="ml-auto flex items-center">
            {back ? (
              <Link to="/" className="inline-flex min-h-12 items-center font-serif text-lg leading-none tracking-tight text-muted">
                Wuxing
              </Link>
            ) : null}
            <SettingsButton onClick={() => setSettingsOpen(true)} />
          </div>
        </div>
        <main className="flex-1">{children}</main>
        <footer className="shell-chrome mt-10 flex flex-col gap-3 border-t border-border pt-5 text-xs leading-relaxed text-subtle">
          <p>For entertainment and educational purposes only.</p>
          <p>
            English translations and explanations are by the app author. Original Chinese texts are
            public domain.
          </p>
          <p className="flex gap-4">
            <Link to="/privacy" className="inline-flex min-h-12 items-center underline-offset-2 hover:text-fg hover:underline">
              Privacy
            </Link>
            <Link to="/terms" className="inline-flex min-h-12 items-center underline-offset-2 hover:text-fg hover:underline">
              Terms
            </Link>
          </p>
        </footer>
      </div>

      <div className="app-dock">
        <aside className="ad-slot" aria-label="Advertisement" data-ad-slot="banner">
          <span>Advertisement</span>
        </aside>
        <nav aria-label="Sections">
          <ul className="mx-auto grid max-w-3xl grid-cols-6">
            {TABS.map((tab) => {
              const active = tab.match(pathname);
              const Icon = tab.icon;
              return (
                <li key={tab.to}>
                  <Link
                    to={tab.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 flex-col items-center justify-center gap-0.5 px-0.5 py-1 text-[0.625rem] font-medium leading-tight tracking-tight",
                      active ? "text-accent" : "text-subtle hover:text-fg",
                    )}
                  >
                    <Icon className="size-5 shrink-0" strokeWidth={active ? 2.2 : 1.7} />
                    <span className="max-w-full text-center leading-tight">{tab.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <SettingsMenu open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

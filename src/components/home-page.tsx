import { Link } from "@tanstack/react-router";
import { BookOpen, Compass, Heart, Landmark, Users } from "lucide-react";
import { DailyAdvice } from "@/components/daily-advice";
import { NowCard, useClientNow } from "@/components/now-card";
import { PageHeader } from "@/components/page-header";
import { PoemOfDay } from "@/components/poem-day";
import { useMe } from "@/lib/store";

const LINKS = [
  { to: "/theory", label: "Theory", hint: "Five phases, pillars, useful god", icon: Landmark },
  { to: "/people", label: "People", hint: "Charts saved on this device", icon: Users },
  { to: "/poems", label: "Poems", hint: "English readings, by phase", icon: BookOpen },
  { to: "/fengshui", label: "Feng Shui", hint: "Peak, Ming Gua, the room", icon: Compass },
  { to: "/health", label: "Body", hint: "Climate, not a diagnosis", icon: Heart },
] as const;

export function HomePage() {
  const me = useMe();
  const now = useClientNow();

  return (
    <article className="flex flex-col gap-5">
      <div data-sheet="intro">
        <PageHeader
          kicker="Today"
          title="The day as it stands"
          lede="Today's pillars, the element of the day, and the poem of the day. Charts stay on this device."
        />
      </div>

      <div data-sheet="pillars">
        <NowCard now={now} me={me} />
      </div>
      <DailyAdvice now={now} me={me} />
      <div data-sheet="poem">
        <PoemOfDay now={now} me={me} />
      </div>

      <nav aria-label="Quick links" data-sheet="links" className="no-print flex flex-col gap-3">
        <h2 className="font-serif text-2xl tracking-tight">Quick links</h2>
        {!me ? (
          <Link
            to="/cast"
            search={{ me: true, relation: "self" }}
            className="flex min-h-12 items-center gap-3 rounded-xl bg-surface px-4 py-3 shadow-[var(--shadow-border)]"
          >
            <span className="font-serif text-2xl leading-none">1</span>
            <span>
              <span className="block text-sm font-medium">Save you</span>
              <span className="block text-xs text-muted">Feng Shui, Body, and a personal poem open after a chart</span>
            </span>
          </Link>
        ) : null}
        <ul className="grid grid-cols-2 gap-2">
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="flex min-h-12 items-center gap-3 rounded-xl bg-surface px-3 py-3 shadow-[var(--shadow-border)]"
                >
                  <Icon className="size-5 shrink-0 text-muted" strokeWidth={1.7} />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{item.label}</span>
                    <span className="block text-xs leading-snug text-muted">{item.hint}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </article>
  );
}

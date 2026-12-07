import type { ReactNode } from "react";

export function PageHeader({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: ReactNode;
  lede?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">{kicker}</p>
      <h1 className="font-serif text-4xl leading-[0.95] tracking-tight sm:text-5xl">{title}</h1>
      {lede ? <div className="max-w-xl text-base leading-relaxed text-muted">{lede}</div> : null}
    </header>
  );
}

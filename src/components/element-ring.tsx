import { ELEMENT_HAN, ELEMENT_LABEL, ELEMENTS, type Element } from "@/lib/bazi/constants";
import { cn } from "@/lib/utils";

const COLOR: Record<Element, string> = {
  wood: "var(--color-wood)",
  fire: "var(--color-fire)",
  earth: "var(--color-earth)",
  metal: "var(--color-metal)",
  water: "var(--color-water)",
};

export function ElementBars({
  share,
  useful,
  avoid,
}: {
  share: Record<Element, number>;
  useful?: Element;
  avoid?: Element;
}) {
  const max = Math.max(...ELEMENTS.map((e) => share[e]), 0.08);
  return (
    <ul className="flex flex-col gap-3">
      {ELEMENTS.map((el) => {
        const pct = Math.round(share[el] * 100);
        const width = Math.max(4, (share[el] / max) * 100);
        return (
          <li key={el}>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="han text-base" style={{ color: COLOR[el] }}>
                  {ELEMENT_HAN[el]}
                </span>
                <span>{ELEMENT_LABEL[el]}</span>
                {useful === el && (
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-accent">
                    Useful
                  </span>
                )}
                {avoid === el && (
                  <span className="rounded-full bg-fire/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-fire">
                    Avoid
                  </span>
                )}
              </span>
              <span className="tabular-nums text-muted">{pct}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full transition-[width] duration-[var(--motion-slow)] ease-[var(--ease-smooth-out)]"
                style={{ width: `${width}%`, background: COLOR[el] }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const WHEEL: Element[] = ["wood", "fire", "earth", "metal", "water"];

export function WuXingCycle({ className }: { className?: string }) {
  const cx = 128;
  const cy = 114;
  const r = 70;
  const nodes = WHEEL.map((el, i) => {
    const rad = ((-90 + i * 72) * Math.PI) / 180;
    const x = cx + r * Math.cos(rad);
    const y = cy + r * Math.sin(rad);
    const lx = cx + (r + 26) * Math.cos(rad);
    const ly = cy + (r + 26) * Math.sin(rad);
    const anchor: "start" | "middle" | "end" =
      lx > cx + 18 ? "start" : lx < cx - 18 ? "end" : "middle";
    return { el, x, y, lx, ly, anchor };
  });

  return (
    <svg
      viewBox="-4 0 268 232"
      className={cn("w-full", className)}
      role="img"
      aria-label="Five phases: Wood, Fire, Earth, Metal, Water. The outer pentagon generates; the inner star controls."
    >
      <polygon
        points={nodes.map((n) => `${n.x},${n.y}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.28}
        strokeWidth={1.1}
      />
      <polygon
        points={`${nodes[0].x},${nodes[0].y} ${nodes[2].x},${nodes[2].y} ${nodes[4].x},${nodes[4].y} ${nodes[1].x},${nodes[1].y} ${nodes[3].x},${nodes[3].y}`}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.16}
        strokeWidth={0.9}
      />
      {nodes.map((n) => (
        <g key={n.el}>
          <circle cx={n.x} cy={n.y} r={15} fill={COLOR[n.el]} />
          <text
            x={n.x}
            y={n.y + 5}
            textAnchor="middle"
            fontSize="13"
            fill="var(--color-on-element)"
            fontFamily="Noto Serif SC, serif"
            fontWeight={600}
          >
            {ELEMENT_HAN[n.el]}
          </text>
          <text
            x={n.lx}
            y={n.ly + 4}
            textAnchor={n.anchor}
            fontSize="12"
            fill="currentColor"
            fontFamily="Outfit, sans-serif"
            fontWeight={500}
          >
            {ELEMENT_LABEL[n.el]}
          </text>
        </g>
      ))}
    </svg>
  );
}

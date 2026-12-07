import { CARDINALS, type Cardinal } from "@/lib/bazi/fengshui";
import { cn } from "@/lib/utils";

const CX = 100;
const CY = 100;
const R_OUT = 88;
const R_IN = 28;

function polar(deg: number, r: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
}

function wedge(mid: number, span = 45) {
  const a0 = mid - span / 2;
  const a1 = mid + span / 2;
  const p0 = polar(a0, R_OUT);
  const p1 = polar(a1, R_OUT);
  const q1 = polar(a1, R_IN);
  const q0 = polar(a0, R_IN);
  return `M ${p0.x} ${p0.y} A ${R_OUT} ${R_OUT} 0 0 1 ${p1.x} ${p1.y} L ${q1.x} ${q1.y} A ${R_IN} ${R_IN} 0 0 0 ${q0.x} ${q0.y} Z`;
}

export function Compass({
  active,
  secondary,
  className,
}: {
  active?: Cardinal;
  secondary?: Cardinal[];
  className?: string;
}) {
  return (
    <svg
      viewBox="-8 -8 216 216"
      className={cn("w-full text-muted", className)}
      role="img"
      aria-label="Compass, north up. Peak palace highlighted."
    >
      {CARDINALS.map((d) => {
        const on = active === d.key;
        const soft = secondary?.includes(d.key) && !on;
        const labelAt = polar(d.deg, 64);
        return (
          <g key={d.key}>
            <path
              d={wedge(d.deg)}
              className={on ? "fill-accent" : soft ? "fill-accent/15" : "fill-surface-2"}
              stroke="currentColor"
              strokeOpacity={0.18}
              strokeWidth={0.8}
            />
            <text
              x={labelAt.x}
              y={labelAt.y + 4}
              textAnchor="middle"
              fontSize="9"
              fontFamily="Outfit, sans-serif"
              fontWeight={on ? 600 : 500}
              className={on ? "fill-accent-fg" : "fill-current"}
            >
              {d.short}
            </text>
          </g>
        );
      })}
      <circle
        cx={CX}
        cy={CY}
        r={R_IN - 1}
        className={active === "center" ? "fill-accent" : "fill-surface"}
        stroke="currentColor"
        strokeOpacity={0.2}
        strokeWidth={0.8}
      />
      <text
        x={CX}
        y={CY + 4}
        textAnchor="middle"
        fontSize="8"
        fontFamily="Outfit, sans-serif"
        fontWeight={500}
        className={active === "center" ? "fill-accent-fg" : "fill-current"}
      >
        中
      </text>
    </svg>
  );
}

import { ELEMENT_HAN, ELEMENT_LABEL, type Element } from "@/lib/bazi/constants";
import { cn } from "@/lib/utils";

const TONE: Record<Element, string> = {
  wood: "text-wood",
  fire: "text-fire",
  earth: "text-earth",
  metal: "text-metal",
  water: "text-water",
};

export function ElementMark({
  element,
  className,
}: {
  element: Element;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-baseline gap-1", TONE[element], className)}>
      <span className="han">{ELEMENT_HAN[element]}</span>
      <span>{ELEMENT_LABEL[element]}</span>
    </span>
  );
}

export function ElementDot({ element }: { element: Element }) {
  return (
    <span
      className={cn("inline-block size-2 rounded-full", {
        "bg-wood": element === "wood",
        "bg-fire": element === "fire",
        "bg-earth": element === "earth",
        "bg-metal": element === "metal",
        "bg-water": element === "water",
      })}
      aria-hidden
    />
  );
}

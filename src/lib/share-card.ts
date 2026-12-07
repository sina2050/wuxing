export type CardSpec = {
  kicker: string;
  title: string;
  subtitle?: string;
  lines: string[];
  foot?: string;
};

const PAPER = "#efe8d8";
const INK = "#1c1814";
const MUTED = "#6a6358";
const DOTS = ["#2f5a38", "#9a3328", "#7a5a28", "#8d887e", "#2c4d5c"];

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(next).width > max && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}

export async function renderCard(spec: CardSpec): Promise<Blob> {
  await document.fonts.ready;
  const width = 1080;
  const ctxMeasure = document.createElement("canvas").getContext("2d");
  if (!ctxMeasure) throw new Error("Canvas is not available.");
  ctxMeasure.font = "500 42px Outfit, sans-serif";
  const body = spec.lines.flatMap((line) => wrap(ctxMeasure, line, 880));
  const height = Math.max(1350, 520 + body.length * 64 + 220);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available.");

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);

  const wash = ctx.createRadialGradient(860, 180, 40, 860, 200, 520);
  wash.addColorStop(0, "rgba(154, 51, 40, 0.16)");
  wash.addColorStop(0.45, "rgba(47, 90, 56, 0.08)");
  wash.addColorStop(1, "rgba(239, 232, 216, 0)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, 640);

  ctx.strokeStyle = "rgba(28, 24, 20, 0.18)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  let y = 140;
  DOTS.forEach((color, i) => {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(120 + i * 36, y, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = MUTED;
  ctx.font = "500 28px Outfit, sans-serif";
  ctx.fillText("WUXING", 120 + DOTS.length * 36 + 8, y + 10);

  y = 240;
  ctx.fillStyle = MUTED;
  ctx.font = "500 26px Outfit, sans-serif";
  ctx.fillText(spec.kicker.toUpperCase(), 120, y);

  y += 86;
  ctx.fillStyle = INK;
  ctx.font = "600 72px 'Cormorant Garamond', serif";
  const titleLines = wrap(ctx, spec.title, 840).slice(0, 3);
  for (const line of titleLines) {
    ctx.fillText(line, 120, y);
    y += 84;
  }

  if (spec.subtitle) {
    y += 8;
    ctx.fillStyle = MUTED;
    ctx.font = "500 32px Outfit, sans-serif";
    for (const line of wrap(ctx, spec.subtitle, 840).slice(0, 2)) {
      ctx.fillText(line, 120, y);
      y += 46;
    }
  }

  y += 28;
  ctx.strokeStyle = "rgba(28, 24, 20, 0.15)";
  ctx.beginPath();
  ctx.moveTo(120, y);
  ctx.lineTo(960, y);
  ctx.stroke();
  y += 72;

  ctx.fillStyle = INK;
  ctx.font = "500 42px Outfit, sans-serif";
  for (const line of body.slice(0, 12)) {
    ctx.fillText(line, 120, y);
    y += 62;
  }

  const foot = spec.foot ?? "For entertainment and educational purposes only.";
  ctx.fillStyle = MUTED;
  ctx.font = "500 26px Outfit, sans-serif";
  const footLines = wrap(ctx, foot, 760);
  let fy = height - 120 - (footLines.length - 1) * 36;
  for (const line of footLines) {
    ctx.fillText(line, 120, fy);
    fy += 36;
  }

  ctx.fillStyle = "#9a3328";
  ctx.fillRect(900, height - 168, 72, 72);
  ctx.fillStyle = PAPER;
  ctx.font = "600 28px 'Noto Serif SC', serif";
  ctx.fillText("五行", 912, height - 122);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not draw the card.");
  return blob;
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export type ShareOutcome = "shared" | "downloaded" | "cancelled";

export async function shareCard(spec: CardSpec): Promise<ShareOutcome> {
  const blob = await renderCard(spec);
  const file = new File([blob], "wuxing.png", { type: "image/png" });
  const payload: ShareData = { files: [file], title: "Wuxing", text: spec.title };
  try {
    if (navigator.share && navigator.canShare?.(payload)) {
      await navigator.share(payload);
      return "shared";
    }
    if (navigator.share) {
      await navigator.share({ title: "Wuxing", text: `${spec.title}\n${spec.lines.join(" ")}` });
      downloadBlob(blob, "wuxing.png");
      return "shared";
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
  }
  downloadBlob(blob, "wuxing.png");
  return "downloaded";
}

export function printSheet(id: string) {
  const prev = document.body.getAttribute("data-print");
  document.body.setAttribute("data-print", id);
  const clear = () => {
    if (prev) document.body.setAttribute("data-print", prev);
    else document.body.removeAttribute("data-print");
    window.removeEventListener("afterprint", clear);
  };
  window.addEventListener("afterprint", clear);
  window.print();
}

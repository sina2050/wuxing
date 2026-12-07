import { useState } from "react";
import { Button } from "@/components/ui/button";
import { printSheet, shareCard, type CardSpec } from "@/lib/share-card";

export function SharePrint({ sheet, card }: { sheet: string; card: CardSpec }) {
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="no-print flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          className="h-auto min-h-12 whitespace-normal px-3 text-center"
          onClick={() => {
            setBusy(true);
            setNote(null);
            void shareCard(card)
              .then((outcome) => {
                if (outcome === "downloaded") setNote("Image saved. Share it from your downloads if the sheet did not open.");
                if (outcome === "shared") setNote("Shared.");
              })
              .catch(() => setNote("The card could not be drawn on this device."))
              .finally(() => setBusy(false));
          }}
        >
          Share
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-auto min-h-12 whitespace-normal px-3 text-center"
          onClick={() => printSheet(sheet)}
        >
          Print / Save as PDF
        </Button>
      </div>
      {note ? <p className="text-xs leading-relaxed text-muted">{note}</p> : null}
    </div>
  );
}

export function PrintMark() {
  return <p className="mb-3 hidden font-serif text-3xl tracking-tight print:block">Wuxing</p>;
}

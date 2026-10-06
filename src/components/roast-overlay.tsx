import { AlertTriangle, Flame, LockKeyhole, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRoastCopy, type AppLanguage, type RoastTrigger } from "@/lib/roast-mode";

type RoastOverlayProps = {
  trigger: RoastTrigger;
  language: AppLanguage;
  onAcknowledge: () => void;
};

export function RoastOverlay({ trigger, language, onAcknowledge }: RoastOverlayProps) {
  const copy = getRoastCopy(language);
  const TriggerIcon = trigger === "LIMIT_EXCEEDED" ? LockKeyhole : AlertTriangle;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="roast-title"
      aria-describedby="roast-subtitle"
      className="hard-grid fixed inset-0 z-[70] flex min-h-dvh overflow-y-auto bg-background px-5 py-6 text-foreground animate-in fade-in duration-200"
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-primary pb-4 text-[10px] font-extrabold uppercase text-primary">
          <span className="flex items-center gap-2"><Flame className="size-4 fill-current" /> Roast Mode</span>
          <span>Protocol 02</span>
        </div>

        <div className="flex flex-1 flex-col justify-center py-10">
          <div className="red-glow mb-8 grid size-16 place-items-center border border-primary bg-primary/10 text-primary">
            <TriggerIcon className="size-8" strokeWidth={2.5} />
          </div>
          <p className="mb-4 text-[10px] font-extrabold uppercase text-primary">// {copy.triggerLabel[trigger]}</p>
          <h2 id="roast-title" className="font-display text-[clamp(3.5rem,17vw,6.5rem)] uppercase leading-[0.86]">
            {copy.title}
          </h2>
          <p id="roast-subtitle" className="mt-8 border-l-2 border-primary bg-primary/10 p-4 text-base font-bold leading-7">
            {copy.subtitle}
          </p>
        </div>

        <Button onClick={onAcknowledge} className="red-glow min-h-14 w-full px-4 py-3">
          <Shield className="size-5" />
          <span className="whitespace-normal text-center">{copy.button}</span>
        </Button>
        <p className="mt-4 text-center text-[9px] font-bold uppercase text-muted-foreground">
          {trigger === "LIMIT_EXCEEDED" ? "Access remains locked" : "Protection remains active"}
        </p>
      </div>
    </div>
  );
}
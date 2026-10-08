import { Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRoastCopy, pickPhrase, roastPhrases, type AppLanguage, type RoastTrigger } from "@/lib/roast-mode";

interface RoastOverlayProps {
  trigger: RoastTrigger;
  language: AppLanguage;
  onAcknowledge: () => void;
  onSurrender: () => void;
  phraseIndex?: number;
}

export function RoastOverlay({ trigger, language, onAcknowledge, onSurrender, phraseIndex = 0 }: RoastOverlayProps) {
  const copy = getRoastCopy(language);
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex flex-col justify-between bg-background hard-grid px-6 py-10 animate-in fade-in duration-200">
      <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-primary">
        <Flame className="size-4" /> {copy.triggerLabel[trigger]}
      </div>
      <div>
        <h2 className="font-display text-5xl uppercase leading-[0.95] text-glow">{pickPhrase(roastPhrases[language], phraseIndex)}</h2>
        <p className="mt-5 text-base text-muted-foreground leading-relaxed">{copy.subtitle}</p>
      </div>
      <div className="flex flex-col gap-4">
        <Button onClick={onAcknowledge} className="h-14 w-full text-base font-extrabold uppercase red-glow">
          {copy.button}
        </Button>
        <Button
          onClick={onSurrender}
          variant="ghost"
          className="h-10 w-full border border-dashed border-border text-xs text-muted-foreground/60 opacity-60 grayscale hover:opacity-80 hover:bg-transparent hover:text-muted-foreground"
        >
          {copy.escape}
        </Button>
      </div>
    </div>
  );
}

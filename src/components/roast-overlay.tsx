import { AlertTriangle, ShieldAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AppLanguage, RoastTrigger } from "@/lib/roast-mode";

interface RoastOverlayProps {
  trigger: RoastTrigger;
  language: AppLanguage;
  onAcknowledge: () => void;
  onSurrender: () => void;
}

export function RoastOverlay({ trigger, language, onAcknowledge, onSurrender }: RoastOverlayProps) {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 px-6 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md border border-primary bg-card p-6 text-foreground shadow-2xl red-glow">
        <div className="mb-4 flex items-center justify-between text-[10px] font-extrabold uppercase text-primary">
          <span className="flex items-center gap-2">
            <AlertTriangle className="size-4" /> Protocol Alert
          </span>
          <span>{trigger}</span>
        </div>

        <h3 className="font-display text-3xl uppercase leading-none mb-3">
          Nice try. <span className="text-primary">Stay hard.</span>
        </h3>

        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
          You are attempting to bypass your discipline settings. Remember why you started this journey. No excuses.
        </p>

        <div className="flex flex-col gap-2">
          <Button onClick={onAcknowledge} className="w-full h-12 bg-primary text-primary-foreground font-extrabold uppercase">
            Accept & Return to Focus
          </Button>
          <Button onClick={onSurrender} variant="ghost" className="w-full text-muted-foreground hover:text-foreground text-xs uppercase">
            Disable Lockdown (Give Up)
          </Button>
        </div>
      </div>
    </div>
  );
}

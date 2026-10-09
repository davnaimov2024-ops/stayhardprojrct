import { Flame } from "lucide-react";
import { useEffect, useState } from "react";
import { DisciplineCoach } from "@/components/discipline-coach";
import { disciplineCopy, reasonSchema } from "@/lib/discipline";
import { Button } from "@/components/ui/button";
import { getRoastCopy, pickPhrase, roastPhrases, type AppLanguage, type RoastTrigger } from "@/lib/roast-mode";

interface RoastOverlayProps {
  trigger: RoastTrigger;
  language: AppLanguage;
  onAcknowledge: () => void;
  onSurrender: (reason: string) => void;
  phraseIndex?: number;
}

export function RoastOverlay({ trigger, language, onAcknowledge, onSurrender, phraseIndex = 0 }: RoastOverlayProps) {
  const copy = getRoastCopy(language);
  const journal = disciplineCopy[language];
  const [reason, setReason] = useState("");
  const valid = reasonSchema.safeParse(reason).success;
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, []);
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="roast-title" onKeyDown={(event) => {
      if (event.key !== "Tab") return;
      const controls = event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), textarea');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }} className="fixed inset-0 z-[60] overflow-y-auto bg-background hard-grid animate-in fade-in duration-200 motion-reduce:animate-none">
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-6 px-6 py-6">
      <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-primary">
        <Flame className="size-4" /> {copy.triggerLabel[trigger]}
      </div>
      <div>
        <DisciplineCoach language={language} mood="roast" phraseIndex={phraseIndex} />
        <h2 id="roast-title" className="mt-5 font-display text-4xl uppercase leading-tight text-glow">{pickPhrase(roastPhrases[language], phraseIndex)}</h2>
        <p className="mt-5 text-base text-muted-foreground leading-relaxed">{copy.subtitle}</p>
      </div>
      <div className="flex flex-col gap-4">
        <Button autoFocus onClick={onAcknowledge} className="h-14 w-full whitespace-normal text-base font-extrabold uppercase red-glow">
          {copy.button}
        </Button>
        <div className="space-y-2">
          <label htmlFor="surrender-reason" className="block text-sm font-bold">{journal.reason}</label>
          <textarea id="surrender-reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} rows={3} aria-describedby="reason-hint" className="w-full resize-none border border-border bg-card p-3 text-sm outline-none focus:border-primary" />
          <p id="reason-hint" className="text-xs text-muted-foreground">{journal.minimum} · {reason.trim().length}/15</p>
        </div>
        <Button
          disabled={!valid}
          onClick={() => { if (valid) onSurrender(reason); }}
          variant="ghost"
          className="min-h-12 h-auto w-full whitespace-normal border border-dashed border-border py-3 text-xs text-muted-foreground/60 opacity-60 grayscale hover:opacity-80 hover:bg-transparent hover:text-muted-foreground"
        >
          {copy.escape}
        </Button>
      </div>
    </div>
    </div>
  );
}

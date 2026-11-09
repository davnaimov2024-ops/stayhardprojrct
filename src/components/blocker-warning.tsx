import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ShieldAlert, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { blockerCopy, blockerSecondsLeft, type BlockerChallenge } from "@/lib/blocker";
import type { AppLanguage } from "@/lib/roast-mode";

export function BlockerWarning({ challenge, language, onComplete }: { challenge: BlockerChallenge; language: AppLanguage; onComplete: () => void }) {
  const copy = blockerCopy[language];
  const [now, setNow] = useState(Date.now());
  const left = blockerSecondsLeft(challenge, now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, []);
  return <DialogPrimitive.Root open>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-[70] bg-background" />
      <DialogPrimitive.Content onEscapeKeyDown={(event) => event.preventDefault()} onPointerDownOutside={(event) => event.preventDefault()} onInteractOutside={(event) => event.preventDefault()} className="fixed inset-0 z-[71] overflow-y-auto bg-background hard-grid outline-none">
        <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-6 py-8 text-center">
          <ShieldAlert className="mx-auto size-14 text-primary" />
          <p className="text-xs font-extrabold text-primary">{copy.denied} · <span className="break-all">{challenge.targetName}</span></p>
          <DialogPrimitive.Title className="font-display text-6xl leading-none text-primary text-glow">{copy.warning}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="text-lg font-extrabold">{copy.quote}</DialogPrimitive.Description>
          <div className="border-y border-primary/50 py-5"><p className="font-display text-7xl tabular-nums" role="timer" aria-label={copy.wait}>{String(left).padStart(2, "0")}</p><p className="mt-2 text-xs uppercase text-muted-foreground">{left > 0 ? copy.wait : copy.ready}</p></div>
          <Button disabled={left > 0} onClick={() => { if (blockerSecondsLeft(challenge, Date.now()) === 0) onComplete(); }} className="min-h-14 h-auto w-full whitespace-normal py-3"><ArrowRight className="size-4" />{copy.return}</Button>
          <p className="text-xs text-muted-foreground">{copy.retained}</p>
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}
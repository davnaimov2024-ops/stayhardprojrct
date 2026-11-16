import { LockKeyhole, OctagonX, ShieldCheck, Timer, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { detoxClock, detoxCopy, isDetoxCancellationLocked, noMercyCopy, type DetoxSession, type DetoxStatus } from "@/lib/detox";
import type { AppLanguage } from "@/lib/roast-mode";
import { cn } from "@/lib/utils";

export function DetoxTimer({ session, status, now, language, noMercy, hydrated, onNoMercyChange, onStart, onAbort }: { session: DetoxSession | null; status: DetoxStatus; now: number; language: AppLanguage; noMercy: boolean; hydrated: boolean; onNoMercyChange: (enabled: boolean) => void; onStart: () => void; onAbort: () => void }) {
  const copy = detoxCopy[language];
  const mercy = noMercyCopy[language];
  const locked = isDetoxCancellationLocked(session, now);
  const clock = detoxClock(session, now);
  const active = session !== null;
  const remaining = status === "completed" ? 0 : clock.remaining;
  const time = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60].map((n) => String(n).padStart(2, "0")).join(":");
  return <section aria-label={copy.title} className={cn("border-y border-primary/40 py-5", active && "detox-pulse")}>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <h2 className="min-w-0 font-display text-2xl uppercase">{copy.title}</h2>
      <Timer className="size-5 shrink-0 text-primary" />
    </div>
    <p role="status" className="mt-2 text-xs font-extrabold uppercase text-primary">{copy[status]}</p>
    <div className="mt-4 flex items-center justify-between gap-3 border-y border-border py-3">
      <label htmlFor="no-mercy" className="flex min-w-0 items-center gap-2 text-sm font-extrabold uppercase"><LockKeyhole className="size-4 shrink-0 text-primary" />{mercy.mode}</label>
      <Switch id="no-mercy" checked={session ? session.noMercy === true : noMercy} disabled={!hydrated || active} onCheckedChange={onNoMercyChange} aria-describedby="no-mercy-commitment" />
    </div>
    <p id="no-mercy-commitment" className="mt-2 text-xs text-muted-foreground">{mercy.commitment}</p>
    <div className="my-4 text-center">
      <div role="timer" aria-label={copy.remaining} className="font-display text-6xl leading-none tabular-nums text-glow">{time}</div>
      <p className="mt-2 text-[10px] font-bold uppercase text-muted-foreground">{copy.remaining}</p>
    </div>
    <progress value={status === "completed" ? 100 : clock.progress} max={100} aria-label={copy.progress} className="mb-4 h-2 w-full overflow-hidden bg-muted [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary" />
    <Button disabled={!hydrated || locked} onClick={active ? onAbort : onStart} variant={active ? "outline" : "default"} className={cn("min-h-12 h-auto py-3 w-full whitespace-normal px-3 text-sm font-extrabold uppercase", active && "border-primary/60 text-primary")}>
      {locked ? <LockKeyhole className="size-4 shrink-0" /> : active ? <OctagonX className="size-4 shrink-0" /> : status === "completed" ? <ShieldCheck className="size-4 shrink-0" /> : <Zap className="size-4 shrink-0" />}
      {locked ? mercy.locked : active ? copy.abort : copy.start}
    </Button>
  </section>;
}
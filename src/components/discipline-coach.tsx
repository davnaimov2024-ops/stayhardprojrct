import { Flame, ShieldCheck, Trophy } from "lucide-react";
import normalAvatar from "@/assets/coach-normal.jpg";
import roastAvatar from "@/assets/coach-roast.jpg";
import praiseAvatar from "@/assets/coach-praise.jpg";
import { disciplineCopy, getLevel, type CoachMood } from "@/lib/discipline";
import { pickPhrase, type AppLanguage } from "@/lib/roast-mode";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { detoxCopy, rankProgress } from "@/lib/detox";

const avatars = { normal: normalAvatar, roast: roastAvatar, praise: praiseAvatar };
export function DisciplineCoach({ language, mood, phraseIndex, quote }: { language: AppLanguage; mood: CoachMood; phraseIndex: number; quote?: string | undefined }) {
  const copy = disciplineCopy[language];
  const Icon = mood === "praise" ? Trophy : mood === "roast" ? Flame : ShieldCheck;
  return <section aria-label={copy.coach} className="border-y border-border py-4">
    <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-[10px] font-extrabold uppercase text-muted-foreground">
      <span className="min-w-0">{copy.coach}</span><span className="flex shrink-0 items-center gap-1 text-primary"><Icon className="size-3" />{copy.moods[mood]}</span>
    </div>
    <div className="flex items-center gap-4">
      <img src={avatars[mood]} alt={copy.moods[mood]} width={512} height={512} loading="lazy" className="size-24 shrink-0 border border-primary/40 object-cover" />
      <p className="min-w-0 font-display text-2xl uppercase leading-tight break-words">{quote ?? pickPhrase(copy.quotes[mood], phraseIndex)}</p>
    </div>
  </section>;
}

export function LevelProgress({ streak, language, cleanSeconds = 0 }: { streak: number; language: AppLanguage; cleanSeconds?: number }) {
  const [expanded, setExpanded] = useState(false);
  const copy = disciplineCopy[language];
  const level = getLevel(streak, language);
  const progress = rankProgress(streak, level.next, [0, 3, 7, 14, 30][level.level - 1] ?? 0, Math.min(86399, cleanSeconds));
  return <section aria-label={`${copy.level} ${level.level}`} className="space-y-3 py-2">
    <div className="flex items-center gap-3"><Trophy className="size-7 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold uppercase text-muted-foreground">{copy.level} {level.level}</p><h2 className="font-display text-2xl leading-tight break-words">{level.rank}</h2></div></div>
    <Button variant="ghost" aria-label={detoxCopy[language].details} aria-expanded={expanded} onClick={() => setExpanded((v) => !v)} className="h-6 w-full rounded-none p-0">
      <progress value={progress} max={100} aria-label={copy.next} className="pointer-events-none h-2 w-full overflow-hidden bg-muted [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary" />
    </Button>
    <div className="flex justify-between gap-2 text-[10px] uppercase text-muted-foreground"><span>{streak} {copy.days}</span><span>{level.next === undefined ? copy.max : `${copy.next}: ${level.next}`}</span></div>
    {expanded && <p className="text-xs font-bold text-primary">{(cleanSeconds / 3600).toFixed(2)} {detoxCopy[language].elapsed} · {Math.round(progress)}%</p>}
  </section>;
}
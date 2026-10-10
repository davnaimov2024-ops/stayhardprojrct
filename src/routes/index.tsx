import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BarChart3, Flame, LayoutGrid, Plus, Settings, Shield, Volume2, VolumeX, Wind, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { RoastOverlay } from "@/components/roast-overlay";
import { DisciplineCoach, LevelProgress } from "@/components/discipline-coach";
import { advanceStreak, dayKey, disciplineCopy, journalEntrySchema, type CoachMood, type JournalEntry } from "@/lib/discipline";
import { z } from "zod";
import { classifyLimitChange, getRoastCopy, pickPhrase, praisePhrases, type AppLanguage, type RoastTrigger } from "@/lib/roast-mode";
import { t } from "@/lib/i18n";
import { loadState, saveState } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { speakCoach, stopCoachVoice, voiceSupported } from "@/lib/coach-voice";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StayHard — Break the Feed" },
      { name: "description", content: "Hardcore digital detox: block short-form video and reclaim your time." },
      { property: "og:title", content: "StayHard — Break the Feed" },
      { property: "og:description", content: "Hardcore digital detox: block short-form video and reclaim your time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StayHard,
});

type Tab = "dashboard" | "apps" | "stats" | "settings";
interface AppItem { id: string; name: string; mark: string; limit: number; enabled: boolean }

const INITIAL_APPS: AppItem[] = [
  { id: "tt", name: "TikTok", mark: "TT", limit: 15, enabled: true },
  { id: "ig", name: "Instagram", mark: "IG", limit: 30, enabled: true },
  { id: "yt", name: "YouTube Shorts", mark: "YT", limit: 15, enabled: true },
  { id: "x", name: "Twitter/X", mark: "X", limit: 60, enabled: false },
];
const LIMITS = [5, 15, 30, 45, 60];

function StayHard() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [language, setLanguage] = useState<AppLanguage>("en");
  const [lockdown, setLockdown] = useState(true);
  const [roastMode, setRoastMode] = useState(true);
  const [apps, setApps] = useState(INITIAL_APPS);
  const [roast, setRoast] = useState<{ trigger: RoastTrigger; appName: string; onPass?: () => void } | null>(null);
  const [intervention, setIntervention] = useState(false);
  const [surrenders, setSurrenders] = useState(0);
  const [newApp, setNewApp] = useState("");
  const [streak, setStreak] = useState(8);
  const [blocks, setBlocks] = useState(47);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [coachMood, setCoachMood] = useState<CoachMood>("normal");
  const [coachIndex, setCoachIndex] = useState(0);
  const [shameLog, setShameLog] = useState<JournalEntry[]>([]);
  const [streakDay, setStreakDay] = useState("");
  const [streakEligible, setStreakEligible] = useState(true);
  const [voiceSound, setVoiceSound] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const s = t(language);
  const d = disciplineCopy[language];

  useEffect(() => {
    const saved = loadState();
    setCanSpeak(voiceSupported());
    if (saved) {
      if (saved.apps) setApps(saved.apps);
      if (typeof saved.lockdown === "boolean") setLockdown(saved.lockdown);
      if (typeof saved.roastMode === "boolean") setRoastMode(saved.roastMode);
      if (saved.language === "en" || saved.language === "ru") setLanguage(saved.language);
      if (typeof saved.surrenders === "number") setSurrenders(saved.surrenders);
      if (typeof saved.streak === "number") setStreak(saved.streak);
      if (typeof saved.blocks === "number") setBlocks(saved.blocks);
      if (saved.shameLog) setShameLog(saved.shameLog);
      if (typeof saved.voiceSound === "boolean") setVoiceSound(saved.voiceSound);
    }
    const today = dayKey();
    const updated = advanceStreak(saved?.streak ?? 8, saved?.streakDay ?? today, today, saved?.lockdown ?? true, saved?.streakEligible ?? true);
    setStreak(updated.streak);
    setStreakDay(updated.day);
    setStreakEligible(updated.eligible);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveState({ apps, lockdown, roastMode, language, surrenders, streak, blocks, shameLog, streakDay, streakEligible, voiceSound });
  }, [hydrated, apps, lockdown, roastMode, language, surrenders, streak, blocks, shameLog, streakDay, streakEligible, voiceSound]);

  const voiceRef = useRef(voiceSound);
  useEffect(() => { voiceRef.current = voiceSound; }, [voiceSound]);
  // Browsers allow audio only after a first interaction: play the launch clip on it, once.
  useEffect(() => {
    if (!hydrated) return;
    const launch = () => speakCoach(voiceRef.current, "normal");
    window.addEventListener("pointerdown", launch, { once: true });
    return () => window.removeEventListener("pointerdown", launch);
  }, [hydrated]);
  useEffect(() => () => stopCoachVoice(), []);

  useEffect(() => {
    const timer = setInterval(() => setCoachIndex((i) => i + 1), 12000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (coachMood === "normal" || roast) return;
    const timer = setTimeout(() => setCoachMood("normal"), 12000);
    return () => clearTimeout(timer);
  }, [coachMood, roast]);

  useEffect(() => {
    if (!hydrated) return;
    const checkDay = () => {
      const result = advanceStreak(streak, streakDay, dayKey(), lockdown, streakEligible);
      if (result.day !== streakDay) {
        setStreak(result.streak); setStreakDay(result.day); setStreakEligible(result.eligible);
      }
    };
    const timer = setInterval(checkDay, 60000);
    window.addEventListener("focus", checkDay);
    return () => { clearInterval(timer); window.removeEventListener("focus", checkDay); };
  }, [hydrated, streak, streakDay, lockdown, streakEligible]);

  // Guard: roast only when lockdown + roast mode are on; otherwise apply change directly.
  const guard = (action: () => void, appName = "") => {
    if (lockdown && roastMode) {
      setPhraseIdx((i) => i + 1);
      setCoachMood("roast");
      speakCoach(voiceSound, "roast");
      setRoast({ trigger: "TAMPER_ATTEMPT", appName, onPass: action });
    }
    else action();
  };

  const selectTab = (next: Tab) => setTab(next);

  const setLimit = (id: string, limit: number) => {
    const current = apps.find((a) => a.id === id);
    if (!current || !LIMITS.includes(limit)) return;
    const kind = classifyLimitChange(current.limit, limit);
    if (kind === "none") return;
    const apply = () => setApps((p) => p.map((a) => (a.id === id ? { ...a, limit } : a)));
    if (kind === "roast") guard(apply, current.name);
    else {
      apply();
      setCoachMood("praise");
      speakCoach(voiceSound, language, "praise", coachIndex);
      setPhraseIdx((i) => i + 1);
      toast.success(pickPhrase(praisePhrases[language], phraseIdx));
    }
  };

  const toggleApp = (id: string) => {
    const current = apps.find((a) => a.id === id);
    if (!current) return;
    const apply = () => setApps((p) => p.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
    if (current.enabled) guard(apply, current.name);
    else apply();
  };

  const toggleLockdown = (v: boolean) => (v ? setLockdown(true) : guard(() => setLockdown(false)));

  const surrender = (reason: string) => {
    if (!roast) return;
    const entry = journalEntrySchema.safeParse({ id: crypto.randomUUID(), reason, timestamp: new Date().toISOString(), appName: roast.appName || d.protection });
    if (!entry.success) return;
    const pass = roast?.onPass;
    setShameLog((entries) => [entry.data, ...entries]);
    setStreak(0);
    setStreakDay(dayKey());
    setStreakEligible(false);
    setLockdown(false);
    setIntervention(false);
    setRoast(null);
    stopCoachVoice();
    pass?.();
    setSurrenders((n) => n + 1);
    const c = getRoastCopy(language);
    toast(c.shameTitle, { description: c.shameBody });
  };

  const simulateBreach = () => {
    setIntervention(true);
    setBlocks((n) => n + 1);
    setPhraseIdx((i) => i + 1);
    if (roastMode) { setCoachMood("roast"); speakCoach(voiceSound, language, "roast", phraseIdx + 1); setRoast({ trigger: "LIMIT_EXCEEDED", appName: apps.find((app) => app.enabled)?.name ?? d.protection }); }
  };

  const addApp = () => {
    const parsed = z.string().trim().min(1).max(100).safeParse(newApp);
    if (!parsed.success || apps.length >= 200) return;
    const name = parsed.data;
    setApps((p) => [...p, { id: Date.now().toString(), name, mark: name.slice(0, 2).toUpperCase(), limit: 15, enabled: true }]);
    setNewApp("");
  };

  const tabs: { id: Tab; icon: typeof Shield }[] = [
    { id: "dashboard", icon: Shield },
    { id: "apps", icon: LayoutGrid },
    { id: "stats", icon: BarChart3 },
    { id: "settings", icon: Settings },
  ];

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <div className="contents" inert={!!roast}>
      <header className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="font-display text-3xl tracking-wide">STAY<span className="text-primary text-glow">HARD</span></span>
        <span className={cn("text-[10px] font-extrabold uppercase tracking-widest", lockdown ? "text-primary" : "text-muted-foreground")}>
          {lockdown ? s.active : s.off}
        </span>
      </header>

      <main className="flex-1 space-y-4 px-5 py-5 pb-28">
        {tab === "dashboard" && (
          <>
            <div className="border-l-4 border-primary bg-card p-4 text-sm font-extrabold uppercase">{s.quote}</div>
            <DisciplineCoach language={language} mood={coachMood} phraseIndex={coachIndex} />
            <LevelProgress streak={streak} language={language} />
            <div className="hard-grid border border-border bg-card p-6">
              <div className="font-display text-7xl leading-none text-glow">1H 45M</div>
              <div className="mt-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">{s.reclaimed}</div>
              <div className="mt-4 h-1.5 bg-muted"><div className="h-full w-[72%] bg-primary red-glow" /></div>
              <div className="mt-2 text-[11px] uppercase text-muted-foreground">{s.goal}: 2H 30M</div>
            </div>
            <div className="flex items-center justify-between border border-border bg-card p-4">
              <div>
                <div className="text-sm font-extrabold uppercase">{s.lockdown}</div>
                <div className={cn("text-xs font-bold", lockdown ? "text-primary" : "text-muted-foreground")}>{lockdown ? s.active : s.off}</div>
              </div>
              <Switch checked={lockdown} onCheckedChange={toggleLockdown} />
            </div>
            <Button onClick={simulateBreach} variant="outline" className="h-12 w-full font-extrabold uppercase">
              <Zap className="size-4" /> {s.simulate}
            </Button>
          </>
        )}

        {tab === "apps" && (
          <>
            <h2 className="font-display text-4xl">{s.appsTitle}</h2>
            <p className="text-xs text-muted-foreground">{s.appsHint}</p>
            {apps.map((app) => (
              <div key={app.id} className="space-y-3 border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center bg-secondary font-display text-lg text-primary">{app.mark}</span>
                  <span className="flex-1 font-bold">{app.name}</span>
                  <Switch checked={app.enabled} onCheckedChange={() => toggleApp(app.id)} />
                </div>
                <div className="flex items-center justify-between text-xs uppercase text-muted-foreground">
                  <span>{s.dailyLimit}</span>
                  <span className="font-extrabold text-foreground">{app.limit} {s.min}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {LIMITS.map((l) => (
                    <Button
                      key={l}
                      variant="outline"
                      onClick={() => setLimit(app.id, l)}
                      className={cn(
                        "h-9 border px-0 text-xs font-extrabold transition-colors",
                        app.limit === l ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {l}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              <input
                value={newApp}
                maxLength={100}
                aria-label={s.appName}
                onChange={(e) => setNewApp(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addApp()}
                placeholder={s.appName}
                className="flex-1 border border-border bg-card px-3 text-sm outline-none focus:border-primary"
              />
              <Button onClick={addApp} aria-label={s.addApp}><Plus className="size-4" /> {s.add}</Button>
            </div>
          </>
        )}

        {tab === "stats" && (
          <>
            <h2 className="font-display text-4xl">{s.statsTitle}</h2>
            <LevelProgress streak={streak} language={language} />
            <div className="grid grid-cols-2 gap-3">
              {[["12H 20M", s.totalReclaimed], [String(streak).padStart(2, "0"), s.streak], [String(blocks), s.blocks], ["-38%", s.screen]].map(([v, l]) => (
                <div key={l} className="border border-border bg-card p-4">
                  <div className="font-display text-4xl text-primary">{v}</div>
                  <div className="text-[11px] uppercase text-muted-foreground">{l}</div>
                </div>
              ))}
              <div className="col-span-2 border border-border bg-card p-4">
                <div className="font-display text-4xl">{surrenders}</div>
                <div className="text-[11px] uppercase text-muted-foreground">{s.surrenders}</div>
              </div>
            </div>
            <section className="border-t border-border pt-5">
              <h3 className="font-display text-3xl">{d.journal}</h3>
              {shameLog.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{d.empty}</p> : <ol className="mt-3 divide-y divide-border">
                {shameLog.map((entry) => <li key={entry.id} className="space-y-2 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2"><span className="font-bold text-primary break-words">{entry.appName}</span><time dateTime={entry.timestamp} className="text-[10px] text-muted-foreground">{new Date(entry.timestamp).toLocaleString(language === "ru" ? "ru-RU" : "en-US")}</time></div>
                  <p className="whitespace-pre-wrap break-words text-sm text-foreground">{entry.reason}</p>
                </li>)}
              </ol>}
            </section>
          </>
        )}

        {tab === "settings" && (
          <>
            <h2 className="font-display text-4xl">{s.settingsTitle}</h2>
            <div className="border border-border bg-card p-4">
              <div className="mb-3 text-sm font-extrabold uppercase">{s.language}</div>
              <div className="grid grid-cols-2 gap-2">
                {(["en", "ru"] as const).map((l) => (
                  <Button key={l} variant={language === l ? "default" : "outline"} onClick={() => { stopCoachVoice(); setLanguage(l); }} className="font-extrabold">
                    {l === "en" ? "English" : "Русский"}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3 border border-border bg-card p-4">
              {voiceSound ? <Volume2 className="size-6 shrink-0 text-primary" /> : <VolumeX className="size-6 shrink-0 text-muted-foreground" />}
              <div className="min-w-0 flex-1">
                <label htmlFor="coach-voice" className="block text-sm font-extrabold uppercase">{d.voiceSound}</label>
                <p className="text-xs text-muted-foreground">{canSpeak ? (voiceSound ? d.voiceOn : d.voiceOff) : d.voiceUnavailable}</p>
              </div>
              <Switch id="coach-voice" aria-label={d.voiceSound} checked={voiceSound} disabled={!canSpeak} onCheckedChange={(enabled) => { setVoiceSound(enabled); if (!enabled) stopCoachVoice(); }} />
            </div>
            <div className="flex items-center gap-3 border border-primary/50 bg-card p-4">
              <Flame className="size-6 text-primary" />
              <div className="flex-1">
                <div className="text-sm font-extrabold uppercase">{s.roastMode} · {roastMode ? s.armed : s.disarmed}</div>
                <div className="text-xs text-muted-foreground">{s.roastHint}</div>
              </div>
              <Switch checked={roastMode} onCheckedChange={(v) => (v ? setRoastMode(true) : guard(() => setRoastMode(false)))} />
            </div>
            <div className="flex items-center justify-between border border-border bg-card p-4">
              <span className="text-sm font-extrabold uppercase">{s.surrenders}</span>
              <span className="font-display text-3xl">{surrenders}</span>
            </div>
          </>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 mx-auto grid max-w-md grid-cols-4 border-t border-border bg-background/95 backdrop-blur">
        {tabs.map(({ id, icon: Icon }) => (
          <Button
            key={id}
            variant="ghost"
            onClick={() => selectTab(id)}
            className={cn("h-16 min-w-0 flex-col gap-1 rounded-none px-0 py-3 text-[10px] font-extrabold uppercase", tab === id ? "text-primary" : "text-muted-foreground")}
          >
            <Icon className="size-5" /> {s.tabs[id]}
          </Button>
        ))}
      </nav>
      </div>

      {intervention && <Intervention language={language} onClose={() => setIntervention(false)} />}
      {roast && (
        <RoastOverlay
          trigger={roast.trigger}
          language={language}
          onAcknowledge={() => { stopCoachVoice(); setRoast(null); setCoachMood("normal"); if (roast.trigger === "TAMPER_ATTEMPT") setLockdown(true); }}
          onSurrender={surrender}
          phraseIndex={phraseIdx}
        />
      )}
    </div>
  );
}

function Intervention({ language, onClose }: { language: AppLanguage; onClose: () => void }) {
  const s = t(language);
  const [left, setLeft] = useState(15 * 60);
  const [breathing, setBreathing] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background px-6 text-center animate-in fade-in">
      <h2 className="font-display text-6xl uppercase leading-none text-primary text-glow">{s.timeUp}</h2>
      <p className="text-muted-foreground">{s.ejected}</p>
      <div className="font-display text-7xl tabular-nums">{mm}:{ss}</div>
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{s.lockout}</div>
      <Button variant="outline" onClick={() => setBreathing((b) => !b)} className={cn("h-12 w-full font-extrabold uppercase", breathing && "animate-pulse border-primary")}>
        <Wind className="size-4" /> {breathing ? s.breathing : s.breathe}
      </Button>
      <Button variant="ghost" onClick={onClose} className="text-xs uppercase text-muted-foreground">{s.close}</Button>
    </div>
  );
}

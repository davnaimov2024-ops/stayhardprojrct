import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Ban,
  BarChart3,
  Brain,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  Gauge,
  LayoutDashboard,
  LockKeyhole,
  Plus,
  Settings,
  Shield,
  Smartphone,
  Target,
  Wind,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getRoast, type AppLanguage } from "@/lib/roast-mode";

type Tab = "dashboard" | "apps" | "stats" | "settings";
type AppRule = { id: number; name: string; mark: string; enabled: boolean; limit: number };

const starterApps: AppRule[] = [
  { id: 1, name: "TikTok", mark: "TT", enabled: true, limit: 15 },
  { id: 2, name: "Instagram", mark: "IG", enabled: true, limit: 30 },
  { id: 3, name: "YouTube Shorts", mark: "YT", enabled: true, limit: 15 },
  { id: 4, name: "Twitter / X", mark: "X", enabled: false, limit: 60 },
];

const navItems = [
  { id: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
  { id: "apps" as const, label: "Apps", icon: Ban },
  { id: "stats" as const, label: "Stats", icon: BarChart3 },
  { id: "settings" as const, label: "Settings", icon: Settings },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StayHard — Reclaim Your Attention" },
      { name: "description", content: "A strict digital detox dashboard built to break short-form video addiction." },
      { property: "og:title", content: "StayHard — Reclaim Your Attention" },
      { property: "og:description", content: "A strict digital detox dashboard built to break short-form video addiction." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StayHardApp,
});

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <Button
      variant="ghost"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn("h-7 w-12 shrink-0 rounded-full border p-1", checked ? "border-primary bg-primary hover:bg-primary/90" : "border-border bg-secondary")}
    >
      <span className={cn("block size-4 rounded-full transition-transform duration-200", checked ? "translate-x-[18px] bg-primary-foreground" : "translate-x-0 bg-muted-foreground")} />
    </Button>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-5">
      <p className="mb-1 text-[10px] font-extrabold uppercase text-primary">// {kicker}</p>
      <h2 className="font-display text-4xl uppercase leading-none">{title}</h2>
    </div>
  );
}

function StayHardApp() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [lockdown, setLockdown] = useState(true);
  const [apps, setApps] = useState(starterApps);
  const [adding, setAdding] = useState(false);
  const [newApp, setNewApp] = useState("");
  const [intervention, setIntervention] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [breathing, setBreathing] = useState(false);
  const [roastMode, setRoastMode] = useState(true);
  const [language, setLanguage] = useState<AppLanguage>("en");
  const [roastOpen, setRoastOpen] = useState(false);
  const [roastIndex, setRoastIndex] = useState(0);
  const [roastReason, setRoastReason] = useState<"settings" | "limit" | "preview">("preview");

  useEffect(() => {
    if (!intervention || secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [intervention, secondsLeft]);

  const openIntervention = () => {
    setSecondsLeft(15 * 60);
    setBreathing(false);
    setIntervention(true);
  };

  const showRoast = (reason: "settings" | "limit" | "preview") => {
    if (!roastMode && reason !== "preview") return;
    setRoastReason(reason);
    setRoastIndex((current) => current + 1);
    setRoastOpen(true);
  };

  const selectTab = (nextTab: Tab) => {
    if (nextTab === "settings" && tab !== "settings" && lockdown && roastMode) {
      showRoast("settings");
      return;
    }
    setTab(nextTab);
  };

  const addApp = () => {
    const name = newApp.trim();
    if (!name) return;
    setApps((current) => [...current, { id: Date.now(), name, mark: name.slice(0, 2).toUpperCase(), enabled: true, limit: 15 }]);
    setNewApp("");
    setAdding(false);
  };

  return (
    <div className="hard-grid min-h-screen bg-background text-foreground">
      <div className="mx-auto min-h-screen w-full max-w-md border-x border-border/60 bg-background/95 pb-28">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/95 px-5 backdrop-blur-lg">
          <button className="flex items-center gap-2" onClick={() => setTab("dashboard")} aria-label="Go to dashboard">
            <span className="grid size-8 place-items-center bg-primary"><Flame className="size-5 fill-current" /></span>
            <span className="font-display text-2xl uppercase">Stay<span className="text-primary">Hard</span></span>
          </button>
          <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase text-muted-foreground">
            <span className="hard-pulse size-2 rounded-full bg-primary" /> Day 08
          </div>
        </header>

        <main className="px-5 py-6">
          {tab === "dashboard" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="relative overflow-hidden border border-primary bg-primary/10 p-5 red-glow">
                <div className="absolute right-3 top-3 font-display text-6xl text-primary/10">08</div>
                <div className="mb-5 flex items-center gap-2 text-[10px] font-extrabold uppercase text-primary"><Flame className="size-4" /> Today’s order</div>
                <p className="max-w-[285px] font-display text-[2.45rem] uppercase leading-[0.95]">Stay hard. Don’t let the feed consume your life.</p>
              </div>

              <section className="py-9">
                <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">Time reclaimed today</p>
                <div className="flex items-end gap-3">
                  <strong className="font-display text-7xl leading-none">1H 45M</strong>
                  <span className="mb-2 border-b-2 border-primary pb-1 text-xs font-extrabold uppercase text-primary">Reclaimed</span>
                </div>
                <div className="mt-5 h-1.5 bg-secondary"><div className="h-full w-[72%] bg-primary" /></div>
                <div className="mt-2 flex justify-between text-[10px] font-bold uppercase text-muted-foreground"><span>Daily target</span><span>72% of 2H 30M</span></div>
              </section>

              <section className={cn("border p-4 transition-colors", lockdown ? "border-primary bg-primary/5" : "border-border bg-card")}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("grid size-11 place-items-center border", lockdown ? "border-primary text-primary" : "border-border text-muted-foreground")}><Shield className="size-5" /></div>
                    <div><p className="text-[10px] font-bold uppercase text-muted-foreground">Protection mode</p><p className="text-sm font-extrabold uppercase">Hard Lockdown: <span className={lockdown ? "text-primary" : "text-muted-foreground"}>{lockdown ? "Active" : "Paused"}</span></p></div>
                  </div>
                  <Toggle checked={lockdown} onChange={() => setLockdown((value) => !value)} label="Toggle hard lockdown" />
                </div>
              </section>

              <Button onClick={openIntervention} variant="outline" className="mt-4 h-14 w-full justify-between border-primary text-primary hover:bg-primary/10">
                <span className="flex items-center gap-3"><LockKeyhole className="size-5" /> Preview hard intervention</span><ChevronRight className="size-4" />
              </Button>
            </div>
          )}

          {tab === "apps" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <SectionTitle kicker="zero exceptions" title="Blocklist" />
              <p className="mb-6 text-sm leading-6 text-muted-foreground">Set the line. StayHard enforces the limit when your discipline won’t.</p>
              <div className="space-y-3">
                {apps.map((app) => (
                  <article key={app.id} className={cn("border p-4 transition-colors", app.enabled ? "border-border bg-card" : "border-border/60 bg-secondary/30 opacity-60")}>
                    <div className="mb-5 flex items-center gap-3">
                      <div className="grid size-10 place-items-center border border-border bg-secondary font-display text-lg">{app.mark}</div>
                      <div className="min-w-0 flex-1"><h3 className="truncate text-sm font-extrabold">{app.name}</h3><p className="text-[10px] font-bold uppercase text-muted-foreground">{app.enabled ? "Monitored" : "Not blocked"}</p></div>
                      <Toggle checked={app.enabled} onChange={() => setApps((current) => current.map((item) => item.id === app.id ? { ...item, enabled: !item.enabled } : item))} label={`Toggle ${app.name}`} />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase"><span className="text-muted-foreground">Daily hard limit</span><span className="text-primary">{app.limit === 60 ? "1 hour" : `${app.limit} min`}</span></div>
                    <input aria-label={`${app.name} daily limit`} type="range" min="15" max="60" step="15" value={app.limit} onChange={(event) => { const nextLimit = Number(event.target.value); if (nextLimit > app.limit) showRoast("limit"); setApps((current) => current.map((item) => item.id === app.id ? { ...item, limit: nextLimit } : item)); }} className="mt-3 h-1.5 w-full cursor-pointer accent-[var(--primary)]" />
                    <div className="mt-2 flex justify-between text-[9px] font-bold text-muted-foreground"><span>15M</span><span>30M</span><span>45M</span><span>1H MAX</span></div>
                  </article>
                ))}
              </div>
              {adding ? (
                <div className="mt-3 flex gap-2 border border-primary bg-card p-3">
                  <input autoFocus value={newApp} onChange={(event) => setNewApp(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addApp()} placeholder="App name" className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground" />
                  <Button onClick={addApp} className="h-10 w-10 p-0" aria-label="Confirm app"><Check className="size-4" /></Button>
                  <Button onClick={() => setAdding(false)} variant="ghost" className="h-10 w-10 p-0" aria-label="Cancel"><X className="size-4" /></Button>
                </div>
              ) : <Button onClick={() => setAdding(true)} variant="outline" className="mt-3 w-full"><Plus className="size-4" /> Add custom app</Button>}
            </div>
          )}

          {tab === "stats" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <SectionTitle kicker="proof over promises" title="Your stats" />
              <div className="grid grid-cols-2 gap-3">
                {[{ icon: Clock3, value: "12H 20M", label: "Total reclaimed" }, { icon: Flame, value: "08", label: "Day streak" }, { icon: Ban, value: "47", label: "Blocks enforced" }, { icon: Gauge, value: "-38%", label: "Screen time" }].map(({ icon: Icon, value, label }) => (
                  <div key={label} className="border border-border bg-card p-4"><Icon className="mb-5 size-5 text-primary" /><strong className="block font-display text-4xl">{value}</strong><span className="text-[10px] font-bold uppercase text-muted-foreground">{label}</span></div>
                ))}
              </div>
              <div className="mt-5 border border-border bg-card p-5">
                <div className="mb-7 flex items-center justify-between"><span className="text-xs font-extrabold uppercase">Reclaimed this week</span><span className="text-[10px] font-bold uppercase text-primary">+24%</span></div>
                <div className="flex h-36 items-end justify-between gap-2">
                  {[42, 68, 35, 82, 56, 94, 72].map((height, index) => <div key={index} className="flex h-full flex-1 flex-col justify-end gap-2"><div className={cn("w-full", index === 5 ? "bg-primary" : "bg-muted")} style={{ height: `${height}%` }} /><span className="text-center text-[9px] font-bold text-muted-foreground">{["M","T","W","T","F","S","S"][index]}</span></div>)}
                </div>
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <SectionTitle kicker="configure discipline" title="Settings" />
              <section className={cn("mb-5 border p-4 transition-colors", roastMode ? "border-primary bg-primary/5 red-glow" : "border-border bg-card")}>
                <div className="flex items-center gap-3">
                  <div className={cn("grid size-11 place-items-center border", roastMode ? "border-primary text-primary" : "border-border text-muted-foreground")}><AlertTriangle className="size-5" /></div>
                  <div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase text-muted-foreground">Psychological defense</p><p className="text-sm font-extrabold uppercase">Roast Mode: <span className={roastMode ? "text-primary" : "text-muted-foreground"}>{roastMode ? "Armed" : "Off"}</span></p></div>
                  <Toggle checked={roastMode} onChange={() => setRoastMode((value) => !value)} label="Toggle Roast Mode" />
                </div>
                <p className="mt-4 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">Calls out weak impulses when you hit a limit or try to loosen your own rules.</p>
                <div className="mt-4 flex gap-2">
                  <div className="grid flex-1 grid-cols-2 border border-border p-1" aria-label="App language">
                    {(["en", "ru"] as const).map((code) => <Button key={code} onClick={() => setLanguage(code)} variant="ghost" className={cn("h-8 rounded-sm text-[10px]", language === code && "bg-primary text-primary-foreground hover:bg-primary/90")}>{code === "en" ? "English" : "Русский"}</Button>)}
                  </div>
                  <Button onClick={() => showRoast("preview")} variant="outline" className="h-10 border-primary text-primary">Preview</Button>
                </div>
              </section>
              <div className="divide-y divide-border border-y border-border">
                {[{ icon: LockKeyhole, title: "Lockout duration", value: "15 minutes" }, { icon: Target, title: "Daily reclaim goal", value: "2h 30m" }, { icon: Activity, title: "Intervention intensity", value: "Hard" }].map(({ icon: Icon, title, value }) => <button key={title} className="flex w-full items-center gap-4 py-5 text-left"><Icon className="size-5 text-primary" /><span className="flex-1 text-sm font-bold">{title}</span><span className="text-xs text-muted-foreground">{value}</span><ChevronRight className="size-4 text-muted-foreground" /></button>)}
              </div>
              <div className="mt-7 border border-border bg-card p-5"><Brain className="mb-4 size-6 text-primary" /><p className="font-display text-2xl uppercase">No easy mode.</p><p className="mt-2 text-xs leading-5 text-muted-foreground">Changes to active limits take effect tomorrow. You can’t negotiate with the version of you that wants to scroll.</p></div>
            </div>
          )}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto grid h-[76px] max-w-md grid-cols-4 border-t border-border bg-background/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
          {navItems.map(({ id, label, icon: Icon }) => <Button key={id} onClick={() => selectTab(id)} variant="ghost" className={cn("h-full flex-col gap-1 rounded-none px-1 text-[9px]", tab === id ? "text-primary" : "text-muted-foreground")}><Icon className="size-5" strokeWidth={tab === id ? 2.5 : 2} /><span>{label}</span></Button>)}
        </nav>
      </div>

      {intervention && (
        <div role="dialog" aria-modal="true" aria-label="Hard intervention" className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background px-6 pb-10 pt-6 text-foreground animate-in fade-in duration-200">
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-primary pb-4 text-[10px] font-extrabold uppercase text-primary"><span className="flex items-center gap-2"><Ban className="size-4" /> Access terminated</span><span>Protocol 01</span></div>
            <div className="flex flex-1 flex-col justify-center py-10">
              <LockKeyhole className="mb-7 size-10 text-primary" />
              <h2 className="font-display text-[clamp(4rem,20vw,7rem)] uppercase leading-[0.82]">Time is up.<br /><span className="text-primary">Stay hard.</span></h2>
              <p className="mt-8 max-w-sm text-base font-semibold leading-7 text-muted-foreground">You’ve been forcefully ejected from TikTok. Go do something that matters.</p>
              {roastMode && <div className="mt-6 border-l-2 border-primary bg-primary/10 p-4"><div className="mb-2 flex items-center gap-2 text-[10px] font-extrabold uppercase text-primary"><Flame className="size-4" /> Roast Mode</div><p className="text-sm font-bold leading-6">“{getRoast(language, roastIndex)}”</p></div>}
              <div className="my-10 border-y border-border py-6">
                <p className="mb-2 text-[10px] font-extrabold uppercase text-muted-foreground">Re-entry locked for</p>
                <div className="font-display text-6xl tabular-nums">{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}</div>
              </div>
              <Button onClick={() => setBreathing((value) => !value)} className={cn("h-14 w-full", breathing && "bg-accent text-accent-foreground hover:bg-accent/90")}><Wind className={cn("size-5", breathing && "hard-pulse")} />{breathing ? "Breathe in. Hold. Release." : "Start focus breathing"}</Button>
              <Button onClick={() => setIntervention(false)} variant="ghost" className="mt-3 w-full text-muted-foreground">Close preview</Button>
            </div>
            <div className="flex items-center justify-center gap-2 text-[9px] font-bold uppercase text-muted-foreground"><Smartphone className="size-3" /> Device access restricted</div>
          </div>
        </div>
      )}

      {roastOpen && (
        <div role="alertdialog" aria-modal="true" aria-label="Roast Mode reality check" className="fixed inset-0 z-[60] grid place-items-center bg-background/90 p-5 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="red-glow w-full max-w-sm border border-primary bg-background p-5">
            <div className="mb-6 flex items-center justify-between border-b border-primary pb-4 text-[10px] font-extrabold uppercase text-primary"><span className="flex items-center gap-2"><Flame className="size-4 fill-current" /> Roast Mode</span><span>Reality check</span></div>
            <AlertTriangle className="mb-5 size-9 text-primary" />
            <p className="font-display text-4xl uppercase leading-none">{language === "en" ? "Caught you slipping." : "Попался."}</p>
            <p className="mt-5 text-base font-bold leading-7">“{getRoast(language, roastIndex)}”</p>
            <p className="mt-4 text-[10px] font-bold uppercase text-muted-foreground">{roastReason === "settings" ? (language === "en" ? "You tried to escape through settings." : "Ты попытался сбежать через настройки.") : roastReason === "limit" ? (language === "en" ? "You tried to move the line." : "Ты попытался сдвинуть границу.") : (language === "en" ? "Preview protocol." : "Предпросмотр протокола.")}</p>
            <Button onClick={() => setRoastOpen(false)} className="mt-7 h-12 w-full"><Shield className="size-4" /> {language === "en" ? "I stay in control" : "Я держу контроль"}</Button>
            {roastReason === "settings" && <Button onClick={() => { setRoastOpen(false); setTab("settings"); }} variant="ghost" className="mt-2 w-full text-muted-foreground">{language === "en" ? "Open settings anyway" : "Всё равно открыть настройки"}</Button>}
          </div>
        </div>
      )}
    </div>
  );
}
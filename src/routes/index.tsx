import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Ban,
  BarChart3,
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
  Wind,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <Button
      variant="ghost"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "h-7 w-12 shrink-0 rounded-full border p-1 transition-all duration-300",
        checked
          ? "border-primary bg-primary hover:bg-primary/90 shadow-[0_0_12px_rgba(239,68,68,0.4)]"
          : "border-border bg-secondary",
      )}
    >
      <span
        className={cn(
          "block size-4 rounded-full transition-transform duration-300",
          checked ? "translate-x-[18px] bg-primary-foreground" : "translate-x-0 bg-muted-foreground",
        )}
      />
    </Button>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-5 animate-in fade-in slide-in-from-left-2 duration-300">
      <p className="mb-1 text-[10px] font-extrabold uppercase tracking-widest text-primary">// {kicker}</p>
      <h2 className="font-display text-4xl uppercase tracking-wide leading-none">{title}</h2>
    </div>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StayHard — Reclaim Your Attention" },
      { name: "description", content: "A strict digital detox dashboard built to break short-form video addiction." },
    ],
  }),
  component: StayHardApp,
});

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

  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem("stayhard_streak");
    return saved ? parseInt(saved, 10) : 8;
  });

  useEffect(() => {
    localStorage.setItem("stayhard_streak", streak.toString());
  }, [streak]);

  useEffect(() => {
    if (!intervention || secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [intervention, secondsLeft]);

  const startLimitExceededIntervention = () => {
    setSecondsLeft(15 * 60);
    setBreathing(false);
    setIntervention(true);
  };

  const blockTamperAttempt = (continueToSettings = false) => {
    if (!roastMode) {
      if (continueToSettings) setTab("settings");
      return;
    }
    setIntervention(true);
  };

  const selectTab = (nextTab: Tab) => {
    if (nextTab === "settings" && tab !== "settings" && lockdown && roastMode) {
      blockTamperAttempt(true);
      return;
    }
    setTab(nextTab);
  };

  const addApp = () => {
    const name = newApp.trim();
    if (!name) return;
    setApps((current) => [
      ...current,
      { id: Date.now(), name, mark: name.slice(0, 2).toUpperCase(), enabled: true, limit: 15 },
    ]);
    setNewApp("");
    setAdding(false);
  };

  return (
    <div className="dark hard-grid min-h-screen bg-background text-foreground relative selection:bg-primary selection:text-primary-foreground">
      <div className="mx-auto min-h-screen w-full max-w-md border-x border-border/60 bg-background/95 pb-28 shadow-2xl">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border/80 bg-background/90 px-5 backdrop-blur-xl transition-all">
          <button
            className="flex items-center gap-2.5 group transition-transform active:scale-95"
            onClick={() => setTab("dashboard")}
            aria-label="Go to dashboard"
          >
            <span className="grid size-9 place-items-center bg-primary shadow-[0_0_15px_rgba(239,68,68,0.5)] transition-transform group-hover:rotate-6">
              <Flame className="size-5 fill-current text-primary-foreground" />
            </span>
            <span className="font-display text-2xl uppercase tracking-wider">
              Stay<span className="text-primary">Hard</span>
            </span>
          </button>
          <div className="flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">
            <span className="animate-ping absolute size-2 rounded-full bg-primary opacity-75" />
            <span className="relative size-2 rounded-full bg-primary" /> Day {String(streak).padStart(2, "0")}
          </div>
        </header>

        <main className="px-5 py-6">
          {tab === "dashboard" && (
            <div className="animate-in fade-in slide-in-from-bottom-3 duration-400 space-y-6">
              <div className="relative overflow-hidden border border-primary/80 bg-gradient-to-br from-primary/20 via-primary/5 to-background p-6 shadow-[0_0_30px_rgba(239,68,68,0.15)] transition-all hover:shadow-[0_0_40px_rgba(239,68,68,0.25)]">
                <div className="absolute -right-4 -top-4 font-display text-8xl text-primary/10 select-none pointer-events-none">
                  {String(streak).padStart(2, "0")}
                </div>
                <div className="mb-4 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-primary">
                  <Flame className="size-4 animate-bounce" /> Today’s order
                </div>
                <p className="max-w-[280px] font-display text-[2.5rem] uppercase tracking-wide leading-[0.92]">
                  Stay hard. Don’t let the feed consume your life.
                </p>
              </div>

              <section className="border border-border/80 bg-card/60 p-5 backdrop-blur-sm transition-all hover:border-primary/50">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Time reclaimed today
                </p>
                <div className="flex items-end gap-3">
                  <strong className="font-display text-7xl tracking-tighter leading-none text-foreground drop-shadow-sm">
                    1H 45M
                  </strong>
                  <span className="mb-2 border-b-2 border-primary pb-1 text-xs font-extrabold uppercase tracking-widest text-primary animate-pulse">
                    Reclaimed
                  </span>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full w-[72%] bg-gradient-to-r from-primary/80 to-primary shadow-[0_0_10px_rgba(239,68,68,0.5)] transition-all duration-1000" />
                </div>
                <div className="mt-2.5 flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  <span>Daily target</span>
                  <span className="text-primary font-extrabold">72% of 2H 30M</span>
                </div>
              </section>

              <section
                className={cn(
                  "border p-5 transition-all duration-300 backdrop-blur-sm",
                  lockdown
                    ? "border-primary/80 bg-primary/10 shadow-[0_0_20px_rgba(239,68,68,0.15)]"
                    : "border-border bg-card/60",
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        "grid size-12 place-items-center border transition-colors",
                        lockdown
                          ? "border-primary text-primary bg-primary/20 shadow-[0_0_10px_rgba(239,68,68,0.3)]"
                          : "border-border text-muted-foreground bg-secondary",
                      )}
                    >
                      <Shield className="size-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Protection mode
                      </p>
                      <p className="text-sm font-extrabold uppercase tracking-wide">
                        Hard Lockdown:{" "}
                        <span
                          className={cn(
                            "transition-colors",
                            lockdown
                              ? "text-primary font-black drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                              : "text-muted-foreground",
                          )}
                        >
                          {lockdown ? "Active" : "Paused"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={lockdown}
                    onChange={() => (lockdown && roastMode ? blockTamperAttempt() : setLockdown((value) => !value))}
                    label="Toggle hard lockdown"
                  />
                </div>
              </section>

              <Button
                onClick={startLimitExceededIntervention}
                variant="outline"
                className="h-14 w-full justify-between border-primary/60 bg-primary/5 text-primary hover:bg-primary/20 hover:border-primary transition-all shadow-sm font-extrabold uppercase tracking-wider text-xs"
              >
                <span className="flex items-center gap-3">
                  <LockKeyhole className="size-5" /> Simulate limit exceeded
                </span>
                <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          )}

          {tab === "apps" && (
            <div className="animate-in fade-in slide-in-from-bottom-3 duration-400">
              <SectionTitle kicker="zero exceptions" title="Blocklist" />
              <p className="mb-6 text-sm leading-6 text-muted-foreground font-medium">
                Set the line. StayHard enforces the limit when your discipline won’t.
              </p>
              <div className="space-y-3.5">
                {apps.map((app) => (
                  <article
                    key={app.id}
                    className={cn(
                      "border p-4.5 transition-all duration-300 backdrop-blur-sm",
                      app.enabled
                        ? "border-border/80 bg-card/80 shadow-md hover:border-primary/40"
                        : "border-border/40 bg-secondary/20 opacity-60",
                    )}
                  >
                    <div className="mb-4 flex items-center gap-3.5">
                      <div className="grid size-11 place-items-center border border-border/80 bg-secondary font-display text-lg tracking-wider shadow-inner">
                        {app.mark}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-extrabold tracking-wide">{app.name}</h3>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          {app.enabled ? "Monitored & Protected" : "Not blocked"}
                        </p>
                      </div>
                      <Toggle
                        checked={app.enabled}
                        onChange={() =>
                          app.enabled && roastMode
                            ? blockTamperAttempt()
                            : setApps((current) =>
                                current.map((item) =>
                                  item.id === app.id ? { ...item, enabled: !item.enabled } : item,
                                ),
                              )
                        }
                        label={`Toggle ${app.name}`}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                      <span className="text-muted-foreground">Daily hard limit</span>
                      <span className="text-primary font-extrabold">
                        {app.limit === 60 ? "1 hour" : `${app.limit} min`}
                      </span>
                    </div>
                    <input
                      aria-label={`${app.name} daily limit`}
                      type="range"
                      min="15"
                      max="60"
                      step="15"
                      value={app.limit}
                      onChange={(event) => {
                        const nextLimit = Number(event.target.value);
                        if (roastMode) {
                          blockTamperAttempt();
                          return;
                        }
                        setApps((current) =>
                          current.map((item) => (item.id === app.id ? { ...item, limit: nextLimit } : item)),
                        );
                      }}
                      className="mt-3 h-1.5 w-full cursor-pointer accent-primary transition-all"
                    />
                  </article>
                ))}
              </div>
              {adding ? (
                <div className="mt-4 flex gap-2 border border-primary bg-card/90 p-3.5 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-in fade-in duration-200">
                  <input
                    autoFocus
                    value={newApp}
                    onChange={(event) => setNewApp(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && addApp()}
                    placeholder="Enter app name..."
                    className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground font-medium"
                  />
                  <Button
                    onClick={addApp}
                    className="h-10 w-10 p-0 shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
                    aria-label="Confirm app"
                  >
                    <Check className="size-4" />
                  </Button>
                  <Button
                    onClick={() => setAdding(false)}
                    variant="ghost"
                    className="h-10 w-10 p-0 shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label="Cancel"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => setAdding(true)}
                  variant="outline"
                  className="mt-4 w-full h-12 border-dashed border-border hover:border-primary hover:text-primary transition-all font-bold uppercase tracking-wider text-xs"
                >
                  <Plus className="size-4 mr-2" /> Add custom app
                </Button>
              )}
            </div>
          )}

          {tab === "stats" && (
            <div className="animate-in fade-in slide-in-from-bottom-3 duration-400">
              <SectionTitle kicker="proof over promises" title="Your stats" />
              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { icon: Clock3, value: "12H 20M", label: "Total reclaimed" },
                  { icon: Flame, value: String(streak).padStart(2, "0"), label: "Day streak" },
                  { icon: Ban, value: "47", label: "Blocks enforced" },
                  { icon: Gauge, value: "-38%", label: "Screen time" },
                ].map(({ icon: Icon, value, label }) => (
                  <div
                    key={label}
                    className="border border-border/80 bg-card/60 p-4.5 transition-all duration-300 hover:border-primary/50 hover:shadow-lg group"
                  >
                    <Icon className="mb-4 size-6 text-primary transition-transform group-hover:scale-110" />
                    <strong className="block font-display text-4xl tracking-tight mb-1">{value}</strong>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="animate-in fade-in slide-in-from-bottom-3 duration-400">
              <SectionTitle kicker="configure discipline" title="Settings" />
              <section
                className={cn(
                  "mb-5 border p-5 transition-all duration-300 backdrop-blur-sm",
                  roastMode
                    ? "border-primary/80 bg-primary/10 shadow-[0_0_25px_rgba(239,68,68,0.2)]"
                    : "border-border bg-card/60",
                )}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={cn(
                      "grid size-12 place-items-center border transition-colors",
                      roastMode
                        ? "border-primary text-primary bg-primary/20 shadow-[0_0_10px_rgba(239,68,68,0.3)]"
                        : "border-border text-muted-foreground bg-secondary",
                    )}
                  >
                    <AlertTriangle className="size-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Psychological defense
                    </p>
                    <p className="text-sm font-extrabold uppercase tracking-wide">
                      Roast Mode:{" "}
                      <span
                        className={cn(
                          "transition-colors",
                          roastMode
                            ? "text-primary font-black drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                            : "text-muted-foreground",
                        )}
                      >
                        {roastMode ? "Armed" : "Off"}
                      </span>
                    </p>
                  </div>
                  <Toggle
                    checked={roastMode}
                    onChange={() => setRoastMode((value) => !value)}
                    label="Toggle Roast Mode"
                  />
                </div>
              </section>
            </div>
          )}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto grid h-[76px] max-w-md grid-cols-4 border-t border-border/80 bg-background/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
          {navItems.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              onClick={() => selectTab(id)}
              variant="ghost"
              className={cn(
                "h-full flex-col gap-1 rounded-none px-1 text-[9px] font-bold uppercase tracking-wider transition-all",
                tab === id ? "text-primary scale-105" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-5 transition-transform" strokeWidth={tab === id ? 2.75 : 2} />
              <span>{label}</span>
            </Button>
          ))}
        </nav>
      </div>

      {intervention && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hard intervention"
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background/95 px-6 pb-10 pt-6 text-foreground backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300"
        >
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-primary pb-4 text-[10px] font-extrabold uppercase tracking-widest text-primary shadow-[0_1px_0_0_rgba(239,68,68,0.3)]">
              <span className="flex items-center gap-2">
                <Ban className="size-4 animate-pulse" /> Access terminated
              </span>
              <span>Protocol 01</span>
            </div>
            <div className="flex flex-1 flex-col justify-center py-10">
              <LockKeyhole className="mb-7 size-12 text-primary animate-bounce drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
              <h2 className="font-display text-[clamp(3.5rem,18vw,6.5rem)] uppercase tracking-wide leading-[0.85]">
                Time is up.
                <br />
                <span className="text-primary drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]">Stay hard.</span>
              </h2>
              <p className="mt-8 max-w-sm text-sm font-semibold leading-6 text-muted-foreground">
                You’ve been forcefully ejected from the feed. Go channel that energy into something real.
              </p>

              <div className="my-8 border-y border-border/80 py-6 bg-card/40 backdrop-blur-sm text-center">
                <p className="mb-2 text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                  Re-entry locked for
                </p>
                <div className="font-display text-6xl tabular-nums tracking-widest text-primary drop-shadow-[0_0_10px_rgba(239,68,68,0.4)]">
                  {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => setBreathing((value) => !value)}
                  className={cn(
                    "h-14 w-full font-extrabold uppercase tracking-wider text-xs transition-all shadow-md",
                    breathing
                      ? "bg-accent text-accent-foreground shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                      : "bg-primary text-primary-foreground hover:bg-primary/90",
                  )}
                >
                  <Wind className={cn("size-5 mr-2", breathing && "animate-spin")} />
                  {breathing ? "Breathe in. Hold. Release." : "Start focus breathing"}
                </Button>
                <Button
                  onClick={() => setIntervention(false)}
                  variant="outline"
                  className="w-full h-12 border-border text-muted-foreground hover:text-foreground font-bold uppercase tracking-wider text-xs"
                >
                  Close preview
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useCallback } from "react";
import { 
  Shield, 
  Lock, 
  Smartphone, 
  Settings, 
  Plus, 
  X, 
  AlertTriangle, 
  Flame, 
  CheckCircle2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type Tab = "dashboard" | "apps" | "settings";

interface AppItem {
  id: string;
  name: string;
  limitMinutes: number;
  enabled: boolean;
  category: string;
}

const INITIAL_APPS: AppItem[] = [
  { id: "1", name: "Instagram", limitMinutes: 30, enabled: true, category: "Social" },
  { id: "2", name: "TikTok", limitMinutes: 15, enabled: true, category: "Social" },
  { id: "3", name: "YouTube", limitMinutes: 45, enabled: false, category: "Entertainment" },
];

export default function FocusGuard() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [apps, setApps] = useState<AppItem[]>(INITIAL_APPS);
  const [roastMode, setRoastMode] = useState<boolean>(true);
  const [lockdown, setLockdown] = useState<boolean>(false);
  const [intervention, setIntervention] = useState<boolean>(false);
  const [interventionMessage, setInterventionMessage] = useState<string>("");

  // Состояние для добавления нового приложения
  const [adding, setAdding] = useState<boolean>(false);
  const [newApp, setNewApp] = useState<string>("");

  // Закрытие модального окна по Escape
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === "Escape" && intervention) {
      setIntervention(false);
    }
  }, [intervention]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Функция срабатывания защиты при несанкционированном изменении
  const blockTamperAttempt = (customReason?: boolean) => {
    setInterventionMessage(
      customReason 
        ? "Access to settings is restricted during active Lockdown." 
        : "Nice try! Roast mode is active. You can't bypass your daily restrictions so easily."
    );
    setIntervention(true);
  };

  // Переключение вкладок
  const selectTab = (nextTab: Tab) => {
    if (nextTab === "settings" && tab !== "settings" && lockdown && roastMode) {
      blockTamperAttempt(true);
      return;
    }
    setTab(nextTab);
  };

  // Добавление кастомного приложения
  const addApp = () => {
    if (!newApp.trim()) return;
    const item: AppItem = {
      id: Date.now().toString(),
      name: newApp.trim(),
      limitMinutes: 30,
      enabled: true,
      category: "Custom",
    };
    setApps((prev) => [...prev, item]);
    setNewApp("");
    setAdding(false);
  };

  // Отмена добавления
  const cancelAdding = () => {
    setAdding(false);
    setNewApp("");
  };

  // Изменение переключателя включения приложения
  const handleToggleApp = (id: string, currentStatus: boolean) => {
    if (lockdown) {
      blockTamperAttempt();
      return;
    }
    setApps((prev) =>
      prev.map((app) => (app.id === id ? { ...app, enabled: !currentStatus } : app))
    );
  };

  // Изменение лимита времени
  const handleLimitChange = (id: string, newLimit: number) => {
    if (lockdown) {
      blockTamperAttempt();
      return;
    }
    setApps((prev) =>
      prev.map((app) => (app.id === id ? { ...app, limitMinutes: newLimit } : app))
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Шапка */}
      <header className="border-b border-slate-800 p-4 flex items-center justify-between bg-slate-900/50 backdrop-blur">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-indigo-500" />
          <h1 className="font-bold text-lg tracking-wide">FocusGuard</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Lockdown</span>
          <Switch 
            checked={lockdown} 
            onCheckedChange={(val) => setLockdown(val)} 
          />
        </div>
      </header>

      {/* Основной контент */}
      <main className="flex-1 p-4 max-w-2xl w-full mx-auto space-y-6">
        {/* Вкладка Dashboard */}
        {tab === "dashboard" && (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/20 text-center space-y-3">
              <Flame className="w-12 h-12 text-indigo-400 mx-auto animate-pulse" />
              <h2 className="text-xl font-semibold">Focus Session Active</h2>
              <p className="text-sm text-slate-400">
                {lockdown 
                  ? "Strict Mode is ON. App limits and critical settings are locked." 
                  : "Standard protection active. Stay focused on your goals."}
              </p>
            </div>
          </div>
        )}

        {/* Вкладка Apps */}
        {tab === "apps" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Managed Applications</h2>
              {!adding && (
                <Button 
                  onClick={() => setAdding(true)} 
                  variant="outline" 
                  size="sm"
                  className="gap-1 text-xs border-slate-700 hover:bg-slate-800"
                >
                  <Plus className="w-4 h-4" /> Add custom app
                </Button>
              )}
            </div>

            {/* Форма добавления нового приложения */}
            {adding && (
              <div className="p-3 rounded-lg border border-slate-700 bg-slate-900 flex items-center gap-2">
                <input
                  autoFocus
                  value={newApp}
                  onChange={(e) => setNewApp(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addApp()}
                  placeholder="Enter app name..."
                  className="flex-1 bg-slate-800 text-sm px-3 py-1.5 rounded border border-slate-700 focus:outline-none focus:border-indigo-500"
                />
                <Button onClick={addApp} size="sm" className="bg-indigo-600 hover:bg-indigo-500">
                  Add
                </Button>
                <Button onClick={cancelAdding} variant="ghost" size="sm" className="p-1 h-8 w-8">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}

            {/* Список приложений */}
            <div className="space-y-3">
              {apps.map((app) => (
                <div 
                  key={app.id} 
                  className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-sm">{app.name}</h3>
                      <span className="text-xs text-slate-500">{app.category}</span>
                    </div>
                    <Switch
                      checked={app.enabled}
                      onCheckedChange={() => handleToggleApp(app.id, app.enabled)}
                    />
                  </div>

                  {app.enabled && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Daily Limit</span>
                        <span>{app.limitMinutes} min</span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={120}
                        step={5}
                        value={app.limitMinutes}
                        onChange={(e) => handleLimitChange(app.id, Number(e.target.value))}
                        className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Вкладка Settings */}
        {tab === "settings" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Guard Settings</h2>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-medium text-sm">Roast Mode</h3>
                <p className="text-xs text-slate-500">Sarcastic alerts when limits are exceeded</p>
              </div>
              <Switch checked={roastMode} onCheckedChange={setRoastMode} />
            </div>
          </div>
        )}
      </main>

      {/* Навигационная панель */}
      <nav className="border-t border-slate-800 bg-slate-900/80 backdrop-blur p-2 flex justify-around">
        <button
          onClick={() => selectTab("dashboard")}
          className={cn(
            "flex flex-col items-center gap-1 text-xs px-4 py-2 rounded-lg transition-colors",
            tab === "dashboard" ? "text-indigo-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
          )}
        >
          <Smartphone className="w-5 h-5" />
          Dashboard
        </button>
        <button
          onClick={() => selectTab("apps")}
          className={cn(
            "flex flex-col items-center gap-1 text-xs px-4 py-2 rounded-lg transition-colors",
            tab === "apps" ? "text-indigo-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
          )}
        >
          <Lock className="w-5 h-5" />
          Apps
        </button>
        <button
          onClick={() => selectTab("settings")}
          className={cn(
            "flex flex-col items-center gap-1 text-xs px-4 py-2 rounded-lg transition-colors",
            tab === "settings" ? "text-indigo-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
          )}
        >
          <Settings className="w-5 h-5" />
          Settings
        </button>
      </nav>

      {/* Модальное окно вмешательства (Intervention Modal) */}
      {intervention && (
        <div 
          role="dialog" 
          aria-modal="true"
          className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div className="max-w-md w-full bg-slate-900 border border-red-500/30 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Access Denied</h3>
            <p className="text-sm text-slate-300">{interventionMessage}</p>
            <Button 
              onClick={() => setIntervention(false)} 
              className="w-full bg-red-600 hover:bg-red-500 text-white"
            >
              Understand & Go Back
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

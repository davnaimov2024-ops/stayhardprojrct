import { useState } from "react";
import { ArrowRight, Globe, LockKeyhole, Plus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { blockerCopy, isTargetBlocked, type BlockerTarget } from "@/lib/blocker";
import type { AppLanguage } from "@/lib/roast-mode";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface Props {
  targets: BlockerTarget[]; lockdown: boolean; language: AppLanguage;
  onLockdown: (value: boolean) => void; onToggle: (id: string) => void;
  onAccess: (target: BlockerTarget) => void; onAdd: (name: string) => boolean;
  onLimit: (id: string, limit: number) => void; limits: number[];
}
export function BlockerSummary({ targets, lockdown, language, onManage }: Pick<Props, "targets" | "lockdown" | "language"> & { onManage: () => void }) {
  const copy = blockerCopy[language];
  return <section className="border-y border-border py-4">
    <div className="flex items-start gap-3"><ShieldCheck className="mt-1 size-5 shrink-0 text-primary" /><div className="min-w-0 flex-1">
      <h2 className="font-display text-2xl">{copy.title}</h2>
      <p className="text-xs text-muted-foreground">{targets.filter((target) => target.enabled).length} {copy.selected} · {lockdown ? copy.locked : copy.available}</p>
    </div></div>
    <Button variant="outline" className="mt-3 w-full whitespace-normal" onClick={onManage}>{copy.manage}<ArrowRight className="size-4" /></Button>
  </section>;
}
export function AppBlocker({ targets, lockdown, language, onLockdown, onToggle, onAccess, onAdd, onLimit, limits }: Props) {
  const copy = blockerCopy[language];
  const ui = t(language);
  const [name, setName] = useState("");
  const [error, setError] = useState(false);
  return <section className="space-y-4">
    <h2 className="font-display text-4xl leading-tight">{copy.title}</h2>
    <p className="text-xs text-muted-foreground">{copy.scope}</p>
    <div className="flex items-center gap-3 border-y border-primary/50 py-4">
      <ShieldCheck className="size-6 shrink-0 text-primary" /><div className="min-w-0 flex-1"><h3 className="text-sm font-extrabold uppercase">{copy.master}</h3><p className="text-xs text-primary">{lockdown ? ui.active : ui.off}</p></div>
      <Switch aria-label={copy.master} checked={lockdown} onCheckedChange={onLockdown} />
    </div>
    <div className="space-y-3">{targets.map((target) => {
      const blocked = isTargetBlocked(lockdown, target);
      return <div key={target.id} className="space-y-3 border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => onAccess(target)} aria-label={`${copy.open} ${target.name}`} className="h-auto min-h-12 min-w-0 flex-1 justify-start px-0 normal-case">
            <span className="flex size-10 shrink-0 items-center justify-center bg-secondary text-primary">{blocked ? <LockKeyhole className="size-5" /> : <Globe className="size-5" />}</span>
            <span className="min-w-0 text-left"><span className="block break-words text-sm font-bold">{target.name}</span><span className="block text-[10px] uppercase text-muted-foreground">{blocked ? copy.locked : copy.available}</span></span>
          </Button>
          <Switch aria-label={`${copy.toggle} ${target.name}`} checked={target.enabled} onCheckedChange={() => onToggle(target.id)} />
        </div>
        <div className="flex justify-between text-xs uppercase text-muted-foreground"><span>{ui.dailyLimit}</span><span>{target.limit} {ui.min}</span></div>
        <div className="grid grid-cols-5 gap-1.5">{limits.map((limit) => <Button key={limit} variant="outline" onClick={() => onLimit(target.id, limit)} className={cn("h-9 px-0 text-xs", target.limit === limit && "border-primary bg-primary text-primary-foreground")}>{limit}</Button>)}</div>
      </div>;
    })}</div>
    <form onSubmit={(event) => { event.preventDefault(); const added = onAdd(name); setError(!added); if (added) setName(""); }} className="space-y-2">
      <div className="flex gap-2"><Input value={name} maxLength={100} aria-label={copy.add} aria-invalid={error} aria-describedby={error ? "blocker-add-error" : undefined} placeholder={copy.placeholder} onChange={(event) => { setName(event.target.value); setError(false); }} className="min-w-0 flex-1 rounded-none" /><Button type="submit" size="icon" aria-label={copy.add} title={copy.add} disabled={!name.trim()}><Plus className="size-5" /></Button></div>
      {error && <p id="blocker-add-error" role="alert" className="text-xs text-primary">{copy.duplicate}</p>}
    </form>
  </section>;
}
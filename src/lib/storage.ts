import { z } from "zod";
import { journalEntrySchema, type JournalEntry } from "./discipline";
const KEY = "stayhard:state:v1";
const stateSchema = z.object({
  apps: z.array(z.object({ id: z.string().min(1).max(100), name: z.string().min(1).max(100), mark: z.string().max(100), limit: z.number().int().min(5).max(60), enabled: z.boolean() })).max(200).optional(),
  lockdown: z.boolean().optional(), roastMode: z.boolean().optional(), language: z.enum(["en", "ru"]).optional(),
  surrenders: z.number().int().nonnegative().optional(), streak: z.number().int().nonnegative().optional(), blocks: z.number().int().nonnegative().optional(),
  shameLog: z.array(journalEntrySchema).optional(),
  streakDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), streakEligible: z.boolean().optional(),
});

export interface PersistedState {
  apps?: { id: string; name: string; mark: string; limit: number; enabled: boolean }[];
  lockdown?: boolean;
  roastMode?: boolean;
  language?: string;
  surrenders?: number;
  streak?: number;
  blocks?: number;
  shameLog?: JournalEntry[];
  streakDay?: string;
  streakEligible?: boolean;
}

export function loadState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const result = stateSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState) {
  try {
    const result = stateSchema.safeParse(state);
    if (result.success) window.localStorage.setItem(KEY, JSON.stringify(result.data));
  } catch {
    /* storage full or blocked */
  }
}

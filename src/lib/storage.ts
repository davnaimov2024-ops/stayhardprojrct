import { z } from "zod";
import { journalEntrySchema } from "./discipline";
import { detoxSessionSchema } from "./detox";
import { blockerChallengeSchema, blockerTargetSchema } from "./blocker";
const KEY = "stayhard:state:v1";
const stateSchema = z.object({
  apps: z.array(blockerTargetSchema).max(200).optional(),
  blockerChallenge: blockerChallengeSchema.nullable().optional(),
  lockdown: z.boolean().optional(), roastMode: z.boolean().optional(), language: z.enum(["en", "ru"]).optional(),
  surrenders: z.number().int().nonnegative().optional(), streak: z.number().int().nonnegative().optional(), blocks: z.number().int().nonnegative().optional(),
  shameLog: z.array(journalEntrySchema).optional(),
  streakDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), streakEligible: z.boolean().optional(),
  detoxSession: detoxSessionSchema.nullable().optional(),
  noMercy: z.boolean().optional(),
  detoxStatus: z.enum(["idle", "active", "aborted", "completed"]).optional(),
  focusSeconds: z.number().int().nonnegative().optional(), focusDay: z.string().optional(),
});

export type PersistedState = z.infer<typeof stateSchema>;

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

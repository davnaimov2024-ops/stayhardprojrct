const KEY = "stayhard:state:v1";

export interface PersistedState {
  apps?: { id: string; name: string; mark: string; limit: number; enabled: boolean }[];
  lockdown?: boolean;
  roastMode?: boolean;
  language?: string;
  surrenders?: number;
  streak?: number;
  blocks?: number;
}

export function loadState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as PersistedState) : null;
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked */
  }
}

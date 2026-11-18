import { registerPlugin } from '@capacitor/core';

export interface StayHardBlockerPlugin {
  setLockdown(options: { enabled: boolean }): Promise<{ lockdown: boolean }>;
  setBlockedPackages(options: { packages: string[] }): Promise<{ count: number }>;
  getStatus(): Promise<{ lockdown: boolean; packages: string[] }>;
}

export const StayHardBlocker = registerPlugin<StayHardBlockerPlugin>('StayHardBlocker');

// Функция включения/выключения режима жесткой блокировки
export async function syncLockdownToNative(enabled: boolean) {
  try {
    await StayHardBlocker.setLockdown({ enabled });
  } catch (err) {
    console.log('Native blocker not available in browser mode:', err);
  }
}

// Функция синхронизации пакетов из списка целей Stay HARD
export async function syncBlockedPackagesToNative(packages: string[]) {
  try {
    await StayHardBlocker.setBlockedPackages({ packages });
  } catch (err) {
    console.log('Native blocker not available in browser mode:', err);
  }
}

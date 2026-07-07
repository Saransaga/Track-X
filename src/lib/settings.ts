import fs from 'fs/promises';
import path from 'path';
import type { Settings } from '@/types';

const SETTINGS_PATH = path.join(process.cwd(), 'src', 'data', 'settings.json');

export async function readSettings(): Promise<Settings> {
  try {
    const raw = await fs.readFile(SETTINGS_PATH, 'utf-8');
    return JSON.parse(raw) as Settings;
  } catch {
    return { monthlyBudget: 0 };
  }
}

export async function writeSettings(settings: Settings): Promise<void> {
  await fs.mkdir(path.dirname(SETTINGS_PATH), { recursive: true });
  await fs.writeFile(SETTINGS_PATH, JSON.stringify(settings, null, 2), 'utf-8');
}

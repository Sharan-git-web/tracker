// Fallback for accounts created before per-user start dates existed —
// preserves their existing day count instead of resetting them to Day 1.
export const LEGACY_START = new Date(2026, 6, 3); // Jul 3 2026

export function iso(d: Date): string {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function todayIso(): string {
  return iso(new Date());
}

export function parseIso(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(start: Date, n: number): Date {
  const d = new Date(start);
  d.setDate(d.getDate() + n);
  return d;
}

export function fmt(d: Date): string {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function currentDay(start: Date): number {
  const now = new Date();
  const a = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.floor((b.getTime() - a.getTime()) / 86400000) + 1;
  return Math.max(1, Math.min(180, diff));
}

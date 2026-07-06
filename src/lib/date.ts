export const START = new Date(2026, 6, 3); // Jul 3 2026

export function iso(d: Date): string {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function todayIso(): string {
  return iso(new Date());
}

export function addDays(n: number): Date {
  const d = new Date(START);
  d.setDate(d.getDate() + n);
  return d;
}

export function fmt(d: Date): string {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function currentDay(): number {
  const now = new Date();
  const a = new Date(START.getFullYear(), START.getMonth(), START.getDate());
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.floor((b.getTime() - a.getTime()) / 86400000) + 1;
  return Math.max(1, Math.min(180, diff));
}

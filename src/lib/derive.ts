import { addDays, currentDay, fmt, iso } from './date';
import type { Problem, Progress } from './types';

export function isDoneId(progress: Progress, id: number): boolean {
  return (progress[id]?.status || '') === 'done';
}

export function doneCount(progress: Progress, rows: Problem[]): number {
  return rows.filter((r) => r.difficulty !== '-' && (progress[r.id]?.status || '') === 'done').length;
}

export function groupByDay(data: Problem[]): { byDay: Record<number, Problem[]>; dayOrder: number[] } {
  const byDay: Record<number, Problem[]> = {};
  const dayOrder: number[] = [];
  data.forEach((r) => {
    if (!byDay[r.day]) {
      byDay[r.day] = [];
      dayOrder.push(r.day);
    }
    byDay[r.day].push(r);
  });
  return { byDay, dayOrder };
}

export function groupByPhase(data: Problem[]): { byPhase: Record<string, Problem[]>; phaseOrder: string[] } {
  const byPhase: Record<string, Problem[]> = {};
  const phaseOrder: string[] = [];
  data.forEach((r) => {
    if (!byPhase[r.phase]) {
      byPhase[r.phase] = [];
      phaseOrder.push(r.phase);
    }
    byPhase[r.phase].push(r);
  });
  return { byPhase, phaseOrder };
}

export interface Matcher {
  active: boolean;
  fn: (r: Problem) => boolean;
}

export function buildMatcher(
  progress: Progress,
  search: string,
  diff: string,
  statusFilter: string,
): Matcher {
  const q = search.trim().toLowerCase();
  const active = q !== '' || diff !== 'all' || statusFilter !== 'all';
  const fn = (r: Problem) => {
    if (q) {
      const hay = (r.problem + ' ' + r.pattern + ' ' + r.topic).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (diff !== 'all' && r.difficulty !== diff) return false;
    if (statusFilter !== 'all') {
      if (r.difficulty === '-') return false;
      const st = progress[r.id]?.status || 'not';
      if (st !== statusFilter) return false;
    }
    return true;
  };
  return { active, fn };
}

export function computeToday(data: Problem[], progress: Progress, start: Date) {
  const { byDay } = groupByDay(data);
  const cd = currentDay(start);
  const rows = byDay[cd] || [];
  const track = rows.filter((r) => r.difficulty !== '-');
  const done = doneCount(progress, rows);
  const first = rows[0];
  return {
    dayNum: cd,
    dateLabel: fmt(addDays(start, cd - 1)),
    phase: first?.phase || '',
    topic: first?.topic || '',
    pattern: first?.pattern || '',
    total: track.length,
    done,
    pctW: (track.length ? Math.round((done / track.length) * 100) : 0) + '%',
    problems: rows,
    empty: rows.length === 0,
  };
}

export interface Section {
  key: string;
  badge: string;
  title: string;
  sub: string;
  total: number;
  done: number;
  pctW: string;
  expanded: boolean;
  problems: Problem[];
}

export function computeDaySections(
  data: Problem[],
  matcher: Matcher,
  progress: Progress,
  expanded: Record<string, boolean>,
  start: Date,
): Section[] {
  const { byDay, dayOrder } = groupByDay(data);
  return dayOrder
    .map((dn): Section | null => {
      const all = byDay[dn];
      const matched = all.filter(matcher.fn);
      if (matcher.active && matched.length === 0) return null;
      const track = all.filter((r) => r.difficulty !== '-');
      const done = doneCount(progress, all);
      const first = all[0];
      const key = 'day-' + dn;
      const isExpanded = matcher.active ? true : !!expanded[key];
      const pct = track.length ? Math.round((done / track.length) * 100) : 0;
      return {
        key,
        badge: 'DAY ' + String(dn).padStart(3, '0'),
        title: first.topic,
        sub: fmt(addDays(start, dn - 1)) + '  ·  ' + first.phase,
        total: track.length,
        done,
        pctW: pct + '%',
        expanded: isExpanded,
        problems: isExpanded ? matched : [],
      };
    })
    .filter((s): s is Section => s !== null);
}

export function computeTopicSections(data: Problem[], matcher: Matcher, progress: Progress, expanded: Record<string, boolean>): Section[] {
  const { byPhase, phaseOrder } = groupByPhase(data);
  return phaseOrder
    .map((ph, i): Section | null => {
      const all = byPhase[ph];
      const matched = all.filter(matcher.fn);
      if (matcher.active && matched.length === 0) return null;
      const track = all.filter((r) => r.difficulty !== '-');
      const done = doneCount(progress, all);
      const days = [...new Set(all.map((r) => r.day))].sort((a, b) => a - b);
      const key = 'phase-' + i;
      const isExpanded = matcher.active ? true : !!expanded[key];
      const pct = track.length ? Math.round((done / track.length) * 100) : 0;
      const num = (ph.split('.')[0] || '').trim();
      const name = ph.replace(/^\d+\.\s*/, '');
      return {
        key,
        badge: 'PH ' + String(num).padStart(2, '0'),
        title: name,
        sub: 'Days ' + days[0] + '–' + days[days.length - 1] + '  ·  ' + track.length + ' problems',
        total: track.length,
        done,
        pctW: pct + '%',
        expanded: isExpanded,
        problems: isExpanded ? matched : [],
      };
    })
    .filter((s): s is Section => s !== null);
}

const DIFF_DEF: Array<[string, string]> = [
  ['Easy', '#6cc08a'],
  ['Medium', '#e0912f'],
  ['Hard', '#d97a52'],
];

const SOLVED_DEF: Array<[string, string, string]> = [
  ['me', 'Solved by me', '#6cc08a'],
  ['ai', 'Used AI', '#c65d3b'],
  ['partial', 'Partial help', '#CD7F32'],
  ['notdone', 'Not solved yet', '#4B392D'],
];

const HEAT_LEVELS = ['#1E1712', 'rgba(201,106,43,.35)', 'rgba(201,106,43,.6)', 'rgba(217,119,6,.82)', '#D97706'];

export function computeStats(data: Problem[], progress: Progress, start: Date) {
  const track = data.filter((r) => r.difficulty !== '-');
  const overallDone = track.filter((r) => isDoneId(progress, r.id)).length;
  const overallTotal = track.length;
  const overallPct = overallTotal ? Math.round((overallDone / overallTotal) * 100) : 0;

  const diff = DIFF_DEF.map(([label, color]) => {
    const rows = track.filter((r) => r.difficulty === label);
    const done = rows.filter((r) => isDoneId(progress, r.id)).length;
    return { label, color, done, total: rows.length, pctW: (rows.length ? Math.round((done / rows.length) * 100) : 0) + '%' };
  });

  const solved = SOLVED_DEF.map(([k, label, color]) => ({
    label,
    color,
    count: track.filter((r) => (progress[r.id]?.solvedBy || 'notdone') === k).length,
  }));

  const doneByDate: Record<string, number> = {};
  Object.values(progress).forEach((e) => {
    if (e && e.status === 'done' && e.doneAt) doneByDate[e.doneAt] = (doneByDate[e.doneAt] || 0) + 1;
  });

  let streak = 0;
  {
    const d = new Date();
    for (;;) {
      if (doneByDate[iso(d)]) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
  }

  const vals = Object.values(doneByDate);
  const maxc = Math.max(1, ...(vals.length ? vals : [1]));
  const cells = [];
  for (let i = 0; i < 180; i++) {
    const d = addDays(start, i);
    const key = iso(d);
    const c = doneByDate[key] || 0;
    let lv = 0;
    if (c > 0) {
      const r = c / maxc;
      lv = r > 0.75 ? 4 : r > 0.5 ? 3 : r > 0.25 ? 2 : 1;
    }
    cells.push({ bg: HEAT_LEVELS[lv], title: fmt(d) + '  ·  ' + c + (c === 1 ? ' problem' : ' problems') });
  }

  return {
    overallDone,
    overallTotal,
    overallPct,
    overallPctW: overallPct + '%',
    diff,
    solved,
    cells,
    heatStart: fmt(start),
    streak,
  };
}

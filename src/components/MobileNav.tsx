import type { ViewKey } from '../lib/types';

const TABS: Array<[ViewKey, string, string]> = [
  ['today', 'Today', '◉'],
  ['day', 'Day-by-Day', '☷'],
  ['topic', 'By Topic', '◫'],
  ['stats', 'Stats', '☰'],
];

interface Props {
  view: ViewKey;
  onView: (v: ViewKey) => void;
  overallPct: number;
  todayDone: number;
  todayTotal: number;
}

export function MobileNav({ view, onView, overallPct, todayDone, todayTotal }: Props) {
  return (
    <header className="md:hidden sticky top-0 z-10 bg-bg-alt border-b border-border">
      <div className="flex items-center justify-between px-4 pt-3 pb-2.5">
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-lg leading-none font-mono text-amber tracking-wide">DSA</span>
          <span className="font-semibold text-[8.5px] leading-none font-mono text-muted tracking-[2px]">180-DAY</span>
        </div>
        <div className="flex flex-col items-end leading-none gap-1">
          <span className="font-bold text-sm font-mono text-amber">{overallPct}%</span>
          <span className="font-medium text-[9.5px] font-mono text-muted">{todayDone}/{todayTotal} today</span>
        </div>
      </div>
      <nav className="flex gap-1 px-2.5 pb-2.5 overflow-x-auto">
        {TABS.map(([key, label, icon]) => {
          const on = view === key;
          return (
            <button
              key={key}
              onClick={() => onView(key)}
              className="flex-none flex items-center gap-1.5 rounded-lg px-3 py-2 whitespace-nowrap"
              style={{ background: on ? '#1E1712' : 'transparent' }}
            >
              <span className="text-xs font-mono" style={{ color: on ? '#D97706' : '#7D7065' }}>
                {icon}
              </span>
              <span className="font-semibold text-xs" style={{ color: on ? '#F5F1EB' : '#B7A99A' }}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}

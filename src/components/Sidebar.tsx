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
  overallDone: number;
  overallTotal: number;
}

export function Sidebar({ view, onView, overallPct, overallDone, overallTotal }: Props) {
  return (
    <aside className="hidden md:flex flex-none w-60.5 sticky top-0 self-start h-screen flex-col bg-bg-alt border-r border-border px-4 py-5.5">
      <div className="px-2.5 pt-1.5 pb-5.5">
        <div className="font-bold text-xl leading-none font-mono text-amber tracking-wide">DSA</div>
        <div className="font-semibold text-[9.5px] leading-none font-mono text-muted tracking-[2.5px] mt-1.5">
          180&#8202;&middot;&#8202;DAY TRACKER
        </div>
      </div>
      <nav className="flex flex-col gap-1">
        {TABS.map(([key, label, icon]) => {
          const on = view === key;
          return (
            <button
              key={key}
              onClick={() => onView(key)}
              className="flex items-center gap-2.5 w-full text-left border-none rounded-[9px] px-3 py-2.5 cursor-pointer hover:bg-panel"
              style={{ background: on ? '#1E1712' : 'transparent' }}
            >
              <span className="flex-none w-[3px] h-[17px] rounded-sm" style={{ background: on ? '#D97706' : 'transparent' }} />
              <span className="flex-none w-[15px] text-center text-[13px] font-mono" style={{ color: on ? '#D97706' : '#7D7065' }}>
                {icon}
              </span>
              <span className="font-semibold text-[13px]" style={{ color: on ? '#F5F1EB' : '#B7A99A' }}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>
      <div className="mt-auto pt-4 px-3 pb-1.5 border-t border-border">
        <div className="flex items-baseline justify-between">
          <span className="font-semibold text-[9.5px] font-mono text-muted tracking-[1.5px]">OVERALL</span>
          <span className="font-bold text-[15px] font-mono text-amber">{overallPct}%</span>
        </div>
        <div className="h-1.5 bg-panel-alt rounded-[3px] overflow-hidden my-2.5">
          <div className="h-full" style={{ width: overallPct + '%', background: 'linear-gradient(90deg,#C96A2B,#D97706)' }} />
        </div>
        <div className="text-[10px] font-medium font-mono text-muted">
          {overallDone} / {overallTotal} solved
        </div>
      </div>
    </aside>
  );
}

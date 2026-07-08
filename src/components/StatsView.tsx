import { useEffect, useState } from 'react';

interface DiffStat {
  label: string;
  color: string;
  done: number;
  total: number;
  pctW: string;
}
interface SolvedStat {
  label: string;
  color: string;
  count: number;
}
interface Cell {
  bg: string;
  title: string;
}

interface Stats {
  overallDone: number;
  overallTotal: number;
  overallPct: number;
  overallPctW: string;
  diff: DiffStat[];
  solved: SolvedStat[];
  cells: Cell[];
  heatStart: string;
}

interface Props {
  stats: Stats;
  onReset: () => void;
  userEmail?: string;
  onSignOut: () => void;
}

const HEAT_LEGEND = ['#1E1712', 'rgba(201,106,43,.35)', 'rgba(201,106,43,.6)', 'rgba(217,119,6,.82)', '#D97706'];

const HAS_HOVER = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export function StatsView({ stats, onReset, userEmail, onSignOut }: Props) {
  const [activeCell, setActiveCell] = useState<number | null>(null);

  useEffect(() => {
    if (activeCell === null) return;
    const close = () => setActiveCell(null);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [activeCell]);

  return (
    <>
      <div className="font-bold text-lg text-text mb-4.5">Statistics</div>
      <div className="grid gap-4 mb-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
        <div className="rounded-xl border border-border p-5.5" style={{ background: 'linear-gradient(135deg,#1E1712,#17110D)' }}>
          <div className="font-semibold text-[10px] font-mono text-brass tracking-wide">OVERALL COMPLETION</div>
          <div className="font-bold text-[44px] font-mono text-amber mt-3 mb-1">
            {stats.overallPct}
            <span className="text-[22px]">%</span>
          </div>
          <div className="text-xs text-text-soft">
            {stats.overallDone} of {stats.overallTotal} problems solved
          </div>
          <div className="h-2 bg-panel-alt rounded overflow-hidden mt-4">
            <div className="h-full" style={{ width: stats.overallPctW, background: 'linear-gradient(90deg,#C96A2B,#D97706)' }} />
          </div>
        </div>

        <div className="bg-panel border border-border rounded-xl px-5.5 py-5">
          <div className="font-semibold text-[10px] font-mono text-muted tracking-wide mb-3.5">BY DIFFICULTY</div>
          {stats.diff.map((d) => (
            <div key={d.label} className="mb-3.5">
              <div className="flex justify-between mb-1.5">
                <span className="font-semibold text-xs" style={{ color: d.color }}>
                  {d.label}
                </span>
                <span className="font-medium text-[11px] font-mono text-muted">
                  {d.done}/{d.total}
                </span>
              </div>
              <div className="h-[7px] bg-panel-alt rounded overflow-hidden">
                <div className="h-full" style={{ width: d.pctW, background: d.color }} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-panel border border-border rounded-xl px-5.5 py-5">
          <div className="font-semibold text-[10px] font-mono text-muted tracking-wide mb-1.5">SOLVED BY &middot; HONESTY</div>
          <div className="text-[10px] text-muted mb-3">How you actually got each solution</div>
          {stats.solved.map((s) => (
            <div key={s.label} className="flex items-center gap-2.5 mb-2.5">
              <span className="flex-none w-[9px] h-[9px] rounded-sm" style={{ background: s.color }} />
              <span className="flex-1 font-medium text-xs text-text-soft">{s.label}</span>
              <span className="flex-none font-semibold text-xs font-mono" style={{ color: s.color }}>
                {s.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-panel border border-border rounded-xl px-5.5 py-5.5 mb-4">
        <div className="flex justify-between items-baseline mb-1">
          <div className="font-semibold text-[10px] font-mono text-muted tracking-wide">ACTIVITY</div>
          <div className="text-[10px] font-mono text-muted">problems marked done &middot; 26 weeks</div>
        </div>
        <div className="text-[11px] text-muted mb-4">Starting {stats.heatStart}</div>
        <div className="overflow-x-auto pb-1 pt-7">
          <div
            className="grid gap-1"
            style={{ gridAutoFlow: 'column', gridTemplateRows: 'repeat(7,13px)', gridAutoColumns: '13px', width: 'max-content' }}
          >
            {stats.cells.map((c, i) => (
              <div key={i} className="relative">
                <div
                  className="rounded-[3px] cursor-pointer"
                  style={{ width: 13, height: 13, background: c.bg }}
                  onMouseEnter={HAS_HOVER ? () => setActiveCell(i) : undefined}
                  onMouseLeave={HAS_HOVER ? () => setActiveCell((v) => (v === i ? null : v)) : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveCell(HAS_HOVER ? i : (v) => (v === i ? null : i));
                  }}
                />
                {activeCell === i && (
                  <div
                    className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-1.5 whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-mono text-text pointer-events-none"
                    style={{ background: '#1E1712', border: '1px solid #31261F' }}
                  >
                    {c.title}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5 mt-4 text-[10px] font-mono text-muted">
          <span>less</span>
          {HEAT_LEGEND.map((bg, i) => (
            <span key={i} className="rounded-[3px]" style={{ width: 12, height: 12, background: bg }} />
          ))}
          <span>more</span>
        </div>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          {userEmail && <span className="text-xs text-muted font-mono">{userEmail}</span>}
          <button
            onClick={onSignOut}
            className="bg-transparent border border-border rounded-lg px-4 py-2.5 font-semibold text-xs text-text-soft cursor-pointer hover:bg-panel-alt"
          >
            Sign out
          </button>
        </div>
        <button
          onClick={onReset}
          className="bg-transparent border rounded-lg px-4 py-2.5 font-semibold text-xs cursor-pointer hover:bg-[#2a1108]"
          style={{ borderColor: '#A9441D', color: '#c65d3b' }}
        >
          Reset all progress
        </button>
      </div>
    </>
  );
}

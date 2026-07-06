import type { Problem, Progress, SolvedBy, Status } from '../lib/types';
import { ProblemRow } from './ProblemRow';

interface Today {
  dayNum: number;
  dateLabel: string;
  phase: string;
  topic: string;
  pattern: string;
  total: number;
  done: number;
  pctW: string;
  problems: Problem[];
  empty: boolean;
}

interface Props {
  today: Today;
  streak: number;
  overallDone: number;
  overallPct: number;
  progress: Progress;
  onToggle: (id: number) => void;
  onStatus: (id: number, status: Status) => void;
  onSolved: (id: number, solvedBy: SolvedBy) => void;
}

export function TodayView({ today, streak, overallDone, overallPct, progress, onToggle, onStatus, onSolved }: Props) {
  const heroStats = [
    { label: 'SOLVED', value: String(overallDone), sub: 'problems' },
    { label: 'OVERALL', value: overallPct + '%', sub: 'complete' },
    { label: 'STREAK', value: String(streak), sub: streak === 1 ? 'day' : 'days' },
  ];

  return (
    <>
      <div className="relative overflow-hidden rounded-[14px] border border-border p-6.5 pt-6.5 mb-5.5" style={{ background: 'linear-gradient(135deg,#1E1712 0%,#17110D 100%)', padding: '26px 30px' }}>
        <div
          className="absolute pointer-events-none rounded-full"
          style={{ top: -70, right: -40, width: 260, height: 260, background: 'radial-gradient(circle,rgba(217,119,6,.14),transparent 68%)' }}
        />
        <div className="relative flex items-stretch justify-between gap-6.5 flex-wrap">
          <div className="flex-none pr-6.5 border-r border-border">
            <div className="font-semibold text-[11px] font-mono text-brass tracking-[3px]">DAY</div>
            <div className="font-bold text-5xl font-mono text-amber mt-1.5">
              {today.dayNum}
              <span className="text-xl text-muted"> /180</span>
            </div>
            <div className="font-medium text-[13px] text-text-soft mt-2">{today.dateLabel}</div>
          </div>
          <div className="flex-1 min-w-[240px] flex flex-col justify-center">
            <div className="inline-block self-start font-semibold text-[10px] font-mono text-bronze bg-[#26201A] border border-border px-2.5 py-1.5 rounded-md tracking-wide">
              {today.phase}
            </div>
            <h2 className="font-bold text-[25px] leading-tight text-text mt-3.5 mb-1.5">{today.topic}</h2>
            <div className="text-[13px] font-mono text-muted">{today.pattern}</div>
            <div className="flex items-center gap-3.5 mt-4.5">
              <div className="flex-1 h-2 bg-bg rounded overflow-hidden">
                <div className="h-full" style={{ width: today.pctW, background: 'linear-gradient(90deg,#C96A2B,#D97706)' }} />
              </div>
              <div className="flex-none font-semibold text-xs font-mono text-amber">
                {today.done}/{today.total} done
              </div>
            </div>
          </div>
          <div className="flex-none flex gap-2.5">
            {heroStats.map((st) => (
              <div key={st.label} className="min-w-[92px] bg-bg border border-border rounded-[11px] px-3.5 py-3.5 flex flex-col justify-center gap-1">
                <div className="font-semibold text-[8.5px] font-mono text-muted tracking-wide">{st.label}</div>
                <div className="font-bold text-2xl font-mono text-text">{st.value}</div>
                <div className="font-medium text-[10px] font-mono text-brass">{st.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-panel border border-border rounded-[11px] overflow-hidden">
        <div className="px-4.5 py-3.5 font-semibold text-[11px] font-mono text-muted tracking-wide border-b border-border">
          TODAY'S PROBLEMS
        </div>
        {today.problems.map((row) => (
          <ProblemRow key={row.id} row={row} progress={progress} onToggle={onToggle} onStatus={onStatus} onSolved={onSolved} />
        ))}
        {today.empty && <div className="p-8.5 text-center text-muted text-[13px]">No problems scheduled for today.</div>}
      </div>
    </>
  );
}

import type { Progress, SolvedBy, Status } from '../lib/types';
import type { Section } from '../lib/derive';
import { ProblemRow } from './ProblemRow';

interface Props {
  viewTitle: string;
  listSummary: string;
  sections: Section[];
  onToggleExpand: (key: string) => void;
  search: string;
  onSearch: (v: string) => void;
  diff: string;
  onDiff: (v: string) => void;
  statusFilter: string;
  onStatusFilter: (v: string) => void;
  progress: Progress;
  onToggle: (id: number) => void;
  onStatus: (id: number, status: Status) => void;
  onSolved: (id: number, solvedBy: SolvedBy) => void;
}

export function ListView({
  viewTitle,
  listSummary,
  sections,
  onToggleExpand,
  search,
  onSearch,
  diff,
  onDiff,
  statusFilter,
  onStatusFilter,
  progress,
  onToggle,
  onStatus,
  onSolved,
}: Props) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="font-bold text-lg text-text">{viewTitle}</div>
        <div className="font-medium text-[11px] font-mono text-muted">{listSummary}</div>
      </div>
      <div className="flex gap-2.5 flex-wrap mb-4.5">
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search problems, patterns, topics…"
          className="flex-1 min-w-[220px] bg-panel-alt border border-border rounded-lg px-3.5 py-2.5 text-text text-[13px]"
        />
        <select
          value={diff}
          onChange={(e) => onDiff(e.target.value)}
          className="appearance-none bg-panel-alt border border-border rounded-lg px-3.5 py-2.5 text-text-soft text-[12.5px] font-medium cursor-pointer"
        >
          <option value="all">All difficulty</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilter(e.target.value)}
          className="appearance-none bg-panel-alt border border-border rounded-lg px-3.5 py-2.5 text-text-soft text-[12.5px] font-medium cursor-pointer"
        >
          <option value="all">All status</option>
          <option value="not">Not Started</option>
          <option value="progress">In Progress</option>
          <option value="done">Done</option>
          <option value="revisit">Revisit</option>
        </select>
      </div>
      <div className="flex flex-col gap-2.5">
        {sections.map((sec) => {
          const isExpanded = sec.expanded;
          return (
            <div key={sec.key} className="bg-panel border border-border rounded-[11px] overflow-hidden">
              <div
                onClick={() => onToggleExpand(sec.key)}
                className="flex items-center gap-3.5 px-4.5 py-3.5 cursor-pointer hover:bg-panel-alt"
              >
                <div className="flex-none w-3.5 font-bold text-[11px] font-mono text-brass">{isExpanded ? '▾' : '▸'}</div>
                <div className="flex-none font-bold text-[10.5px] font-mono text-amber bg-[#26201A] px-2.5 py-1.5 rounded-md tracking-wide">
                  {sec.badge}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-text whitespace-nowrap overflow-hidden text-ellipsis">{sec.title}</div>
                  <div className="text-[11px] font-mono text-muted mt-0.5">{sec.sub}</div>
                </div>
                <div className="flex-none font-semibold text-[11px] font-mono text-text-soft">
                  {sec.done}/{sec.total}
                </div>
                <div className="flex-none w-16 h-1.5 bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-amber" style={{ width: sec.pctW }} />
                </div>
              </div>
              {sec.problems.length > 0 && (
                <div>
                  {sec.problems.map((row) => (
                    <ProblemRow key={row.id} row={row} progress={progress} onToggle={onToggle} onStatus={onStatus} onSolved={onSolved} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {sections.length === 0 && (
          <div className="p-11 text-center text-muted text-[13px] bg-panel border border-border rounded-[11px]">
            No problems match your filters.
          </div>
        )}
      </div>
    </>
  );
}

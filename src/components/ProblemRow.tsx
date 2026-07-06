import type { Problem, Progress, SolvedBy, Status } from '../lib/types';

const DIFF_STYLE: Record<string, { bg: string; c: string }> = {
  Easy: { bg: 'rgba(78,166,114,.16)', c: '#6cc08a' },
  Medium: { bg: 'rgba(217,119,6,.16)', c: '#e0912f' },
  Hard: { bg: 'rgba(169,68,29,.24)', c: '#d97a52' },
};

const STATUS_COLOR: Record<string, string> = {
  not: '#4B392D',
  progress: '#CD7F32',
  done: '#6cc08a',
  revisit: '#C65D3B',
};

interface Props {
  row: Problem;
  progress: Progress;
  onToggle: (id: number) => void;
  onStatus: (id: number, status: Status) => void;
  onSolved: (id: number, solvedBy: SolvedBy) => void;
}

export function ProblemRow({ row, progress, onToggle, onStatus, onSolved }: Props) {
  const isInstruction = row.difficulty === '-';
  const entry = progress[row.id] || { status: 'not' as Status, solvedBy: 'notdone' as SolvedBy };
  const status = entry.status || 'not';
  const solvedBy = entry.solvedBy || 'notdone';
  const isDone = status === 'done';

  if (isInstruction) {
    return (
      <div className="flex items-center gap-3.5 px-3 sm:px-4 py-2.5 border-t border-panel-alt hover:bg-[#26201A]">
        <div className="flex-none w-5 text-center text-brass font-bold text-[13px] font-mono">&#9657;</div>
        <div className="flex-1 min-w-0">
          <span className="text-text-soft italic text-[13.5px]">{row.problem}</span>
          <div className="text-[11px] font-mono text-muted mt-1">{row.pattern}</div>
        </div>
      </div>
    );
  }

  const dm = DIFF_STYLE[row.difficulty] || { bg: 'transparent', c: '#7D7065' };
  const statusColor = STATUS_COLOR[status] || '#4B392D';

  return (
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-3 gap-y-2 sm:gap-3.5 px-3 sm:px-4 py-2.5 border-t border-panel-alt hover:bg-[#26201A]">
      <div className="flex items-center gap-3 sm:contents">
        <div
          onClick={() => onToggle(row.id)}
          title="Toggle done"
          className="w-5.25 h-5.25 flex-none rounded-[5px] border-[1.5px] flex items-center justify-center cursor-pointer"
          style={{ borderColor: '#4B392D', background: isDone ? '#6cc08a' : 'transparent' }}
        >
          {isDone && <span className="text-bg font-extrabold text-[13px]">&#10003;</span>}
        </div>
        <div
          className="flex-none w-16 text-center text-[9.5px] font-semibold font-mono tracking-wide uppercase py-1.5 rounded-[5px]"
          style={{ background: dm.bg, color: dm.c }}
        >
          {row.difficulty}
        </div>
      </div>
      <div className="flex-1 min-w-40 sm:min-w-0">
        {row.link ? (
          <a
            href={row.link}
            target="_blank"
            rel="noopener"
            className="text-text font-medium text-sm no-underline hover:text-amber"
          >
            {row.problem}
          </a>
        ) : (
          <span className="text-text font-medium text-sm">{row.problem}</span>
        )}
        <div className="text-[11px] font-mono text-muted mt-1">
          {row.pattern} &middot; {row.platform}
        </div>
      </div>
      <select
        value={status}
        onChange={(e) => onStatus(row.id, e.target.value as Status)}
        className="flex-1 sm:flex-none w-auto sm:w-30 appearance-none bg-panel-alt text-text-soft border rounded-md px-2.5 py-1.5 text-[11.5px] font-medium cursor-pointer"
        style={{ borderColor: statusColor }}
      >
        <option value="not">Not Started</option>
        <option value="progress">In Progress</option>
        <option value="done">Done</option>
        <option value="revisit">Revisit</option>
      </select>
      <select
        value={solvedBy}
        onChange={(e) => onSolved(row.id, e.target.value as SolvedBy)}
        className="flex-1 sm:flex-none w-auto sm:w-26.5 appearance-none bg-panel-alt text-muted border border-border rounded-md px-2.5 py-1.5 text-[11.5px] font-medium cursor-pointer"
      >
        <option value="notdone">Not Done</option>
        <option value="me">Me</option>
        <option value="ai">AI</option>
        <option value="partial">Partial</option>
      </select>
    </div>
  );
}

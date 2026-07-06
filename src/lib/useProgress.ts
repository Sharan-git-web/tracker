import { useCallback, useState } from 'react';
import type { Progress, SolvedBy, Status } from './types';
import { todayIso } from './date';

const KEY = 'dsa180_progress_v1';

function load(): Progress {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

function persist(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // storage unavailable, progress just won't persist
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load);

  const setStatus = useCallback((id: number, status: Status) => {
    setProgress((s) => {
      const cur = s[id] || { status: 'not' as Status, solvedBy: 'notdone' as SolvedBy };
      const next = { ...cur, status };
      if (status === 'done' && !next.doneAt) next.doneAt = todayIso();
      if (status !== 'done') delete next.doneAt;
      const p = { ...s, [id]: next };
      persist(p);
      return p;
    });
  }, []);

  const setSolved = useCallback((id: number, solvedBy: SolvedBy) => {
    setProgress((s) => {
      const cur = s[id] || { status: 'not' as Status, solvedBy: 'notdone' as SolvedBy };
      const p = { ...s, [id]: { ...cur, solvedBy } };
      persist(p);
      return p;
    });
  }, []);

  const toggleDone = useCallback(
    (id: number) => {
      setProgress((s) => {
        const cur = s[id];
        const status: Status = cur && cur.status === 'done' ? 'not' : 'done';
        const base = cur || { status: 'not' as Status, solvedBy: 'notdone' as SolvedBy };
        const next = { ...base, status };
        if (status === 'done' && !next.doneAt) next.doneAt = todayIso();
        if (status !== 'done') delete next.doneAt;
        const p = { ...s, [id]: next };
        persist(p);
        return p;
      });
    },
    [],
  );

  const reset = useCallback(() => {
    if (typeof confirm === 'function' && !confirm('Reset ALL progress? This cannot be undone.')) return;
    persist({});
    setProgress({});
  }, []);

  return { progress, setStatus, setSolved, toggleDone, reset };
}

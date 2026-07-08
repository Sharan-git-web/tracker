import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Progress, SolvedBy, Status } from './types';
import { iso, LEGACY_START, parseIso, todayIso } from './date';
import { supabase } from './supabase';

// The owner's own account keeps the original schedule (Day 5 as of the app's
// launch date); every other new signup starts fresh at Day 1.
const OWNER_EMAIL = 'sharan.ik1389@gmail.com';

const cacheKey = (userId: string) => `dsa180_progress_v1:${userId}`;

function loadCache(userId: string): Progress {
  try {
    return JSON.parse(localStorage.getItem(cacheKey(userId)) || '{}');
  } catch {
    return {};
  }
}

function saveCache(userId: string, p: Progress) {
  try {
    localStorage.setItem(cacheKey(userId), JSON.stringify(p));
  } catch {
    // storage unavailable, cache just won't persist
  }
}

export function useProgress() {
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<Progress>({});
  const [startDate, setStartDate] = useState<Date>(() => new Date());
  const [loading, setLoading] = useState(true);
  const userRef = useRef<User | null>(null);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  userRef.current = user;

  const hydrate = useCallback(async (u: User) => {
    setProgress(loadCache(u.id));
    const { data, error } = await supabase.from('progress').select('data, start_date').eq('user_id', u.id).maybeSingle();
    if (!error && data) {
      // existing account
      const remote = (data.data ?? {}) as Progress;
      setProgress(remote);
      saveCache(u.id, remote);
      if (data.start_date) {
        setStartDate(parseIso(data.start_date));
      } else {
        // pre-existing account from before per-user start dates — keep their current day count
        setStartDate(LEGACY_START);
        supabase.from('progress').upsert({ user_id: u.id, start_date: iso(LEGACY_START) }, { onConflict: 'user_id' });
      }
    } else {
      // brand new account — Day 1 starts today, except the owner's account
      // which keeps the original schedule
      const d = u.email === OWNER_EMAIL ? LEGACY_START : new Date();
      setStartDate(d);
      supabase.from('progress').upsert({ user_id: u.id, data: {}, start_date: iso(d) }, { onConflict: 'user_id' });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) hydrate(u);
      else setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        setLoading(true);
        hydrate(u);
      } else {
        setProgress({});
        setLoading(false);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [hydrate]);

  const sync = useCallback((p: Progress) => {
    const u = userRef.current;
    if (!u) return;
    saveCache(u.id, p);
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      supabase
        .from('progress')
        .upsert({ user_id: u.id, data: p, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
        .then(({ error }) => {
          if (error) console.error('progress sync failed', error);
        });
    }, 400);
  }, []);

  const setStatus = useCallback(
    (id: number, status: Status) => {
      setProgress((s) => {
        const cur = s[id] || { status: 'not' as Status, solvedBy: 'notdone' as SolvedBy };
        const next = { ...cur, status };
        if (status === 'done' && !next.doneAt) next.doneAt = todayIso();
        if (status !== 'done') delete next.doneAt;
        const p = { ...s, [id]: next };
        sync(p);
        return p;
      });
    },
    [sync],
  );

  const setSolved = useCallback(
    (id: number, solvedBy: SolvedBy) => {
      setProgress((s) => {
        const cur = s[id] || { status: 'not' as Status, solvedBy: 'notdone' as SolvedBy };
        const p = { ...s, [id]: { ...cur, solvedBy } };
        sync(p);
        return p;
      });
    },
    [sync],
  );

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
        sync(p);
        return p;
      });
    },
    [sync],
  );

  const reset = useCallback(() => {
    if (typeof confirm === 'function' && !confirm('Reset ALL progress? This cannot be undone.')) return;
    sync({});
    setProgress({});
  }, [sync]);

  const signOut = useCallback(() => supabase.auth.signOut(), []);

  return { user, loading, progress, startDate, setStatus, setSolved, toggleDone, reset, signOut };
}

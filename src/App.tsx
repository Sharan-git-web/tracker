import { useMemo, useState } from 'react';
import problemsData from './data/problems.json';
import type { Problem, ViewKey } from './lib/types';
import { useProgress } from './lib/useProgress';
import { buildMatcher, computeDaySections, computeStats, computeToday, computeTopicSections } from './lib/derive';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { TodayView } from './components/TodayView';
import { ListView } from './components/ListView';
import { StatsView } from './components/StatsView';
import { AuthGate } from './components/AuthGate';

const data = problemsData as Problem[];

function App() {
  const { user, loading, progress, startDate, setStatus, setSolved, toggleDone, reset, signOut } = useProgress();
  const [view, setView] = useState<ViewKey>('today');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [diff, setDiff] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const toggleExpand = (key: string) => setExpanded((s) => ({ ...s, [key]: !s[key] }));

  const track = useMemo(() => data.filter((r) => r.difficulty !== '-'), []);
  const overallDone = useMemo(
    () => track.filter((r) => (progress[r.id]?.status || '') === 'done').length,
    [track, progress],
  );
  const overallTotal = track.length;
  const overallPct = overallTotal ? Math.round((overallDone / overallTotal) * 100) : 0;

  const today = useMemo(() => computeToday(data, progress, startDate), [progress, startDate]);
  const matcher = useMemo(() => buildMatcher(progress, search, diff, statusFilter), [progress, search, diff, statusFilter]);

  const sections = useMemo(() => {
    if (view === 'day') return computeDaySections(data, matcher, progress, expanded, startDate);
    if (view === 'topic') return computeTopicSections(data, matcher, progress, expanded);
    return [];
  }, [view, matcher, progress, expanded, startDate]);

  const stats = useMemo(() => computeStats(data, progress, startDate), [progress, startDate]);

  const isList = view === 'day' || view === 'topic';

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-bg text-muted text-sm">Loading…</div>;
  }

  if (!user) {
    return <AuthGate />;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-bg text-text">
      <MobileNav view={view} onView={setView} overallPct={overallPct} todayDone={today.done} todayTotal={today.total} />
      <Sidebar view={view} onView={setView} overallPct={overallPct} overallDone={overallDone} overallTotal={overallTotal} />
      <main className="flex-1 min-w-0">
        <div className="max-w-270 mx-auto px-4 sm:px-6 md:px-8.5 pt-4 sm:pt-6 md:pt-7.5 pb-10 md:pb-15">
          {view === 'today' && (
            <TodayView
              today={today}
              streak={stats.streak}
              overallDone={overallDone}
              overallPct={overallPct}
              progress={progress}
              onToggle={toggleDone}
              onStatus={setStatus}
              onSolved={setSolved}
            />
          )}
          {isList && (
            <ListView
              viewTitle={view === 'day' ? 'Day-by-Day' : 'By Topic'}
              listSummary={sections.length + (view === 'day' ? ' days' : ' phases')}
              sections={sections}
              onToggleExpand={toggleExpand}
              search={search}
              onSearch={setSearch}
              diff={diff}
              onDiff={setDiff}
              statusFilter={statusFilter}
              onStatusFilter={setStatusFilter}
              progress={progress}
              onToggle={toggleDone}
              onStatus={setStatus}
              onSolved={setSolved}
            />
          )}
          {view === 'stats' && <StatsView stats={stats} onReset={reset} userEmail={user.email ?? undefined} onSignOut={signOut} />}
        </div>
      </main>
    </div>
  );
}

export default App;

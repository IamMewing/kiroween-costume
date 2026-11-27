// Wake - WakeOS Shell
// The app, dressed as a premium dark "file manager" OS on the CRT: an
// icon sidebar that switches real views (Ledger, Home, Archive, Unrest,
// Settings), a header with mood/unrest telemetry, a summon bar, and a
// paginated grid of task "folders". Pure presentation over the existing
// context + logic.

import { useEffect, useMemo, useRef, useState, FormEvent } from 'react';
import { useAppContext } from '../context/AppContext';
import { isGraveState } from '../utils/graveState';
import { calculateTier } from '../utils/calculations';
import TaskCard from './TaskCard';

export type WakeView = 'home' | 'ledger' | 'archive' | 'stats' | 'settings';

export interface WakeControls {
  lampOn: boolean;
  onToggleLamp: () => void;
  chatter: boolean;
  onToggleChatter: () => void;
  calm: boolean;
  onToggleCalm: () => void;
}

interface WakeOSProps {
  view: WakeView;
  setView: (v: WakeView) => void;
  controls: WakeControls;
}

const PAGE_SIZE = 6;

const Icon = ({ path, filled = false }: { path: string; filled?: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

const ICONS = {
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  archive: 'M3 7h18v4H3zM5 11v9h14v-9M9 15h6',
  pulse: 'M3 12h4l2 6 4-14 2 8h6',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12a7 7 0 0 0-.1-1l2-1.6-2-3.4-2.3 1a7 7 0 0 0-1.7-1L14.5 2h-5l-.4 2.5a7 7 0 0 0-1.7 1l-2.3-1-2 3.4L2.1 11a7 7 0 0 0 0 2l-2 1.6 2 3.4 2.3-1a7 7 0 0 0 1.7 1L9.5 22h5l.4-2.5a7 7 0 0 0 1.7-1l2.3 1 2-3.4-2-1.6c.07-.33.1-.66.1-1Z',
  plus: 'M12 5v14M5 12h14',
};

const NAV: { view: WakeView; icon: string; label: string }[] = [
  { view: 'ledger', icon: ICONS.grid, label: 'Ledger' },
  { view: 'home', icon: ICONS.home, label: 'Overview' },
  { view: 'archive', icon: ICONS.archive, label: 'At rest' },
  { view: 'stats', icon: ICONS.pulse, label: 'Unrest' },
  { view: 'settings', icon: ICONS.gear, label: 'Settings' },
];

const SUBTITLE: Record<WakeView, string> = {
  home: 'Overview',
  ledger: 'The Ledger',
  archive: 'At Rest',
  stats: 'Unrest',
  settings: 'Settings',
};

function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" className={`wake-toggle ${on ? 'is-on' : ''}`} onClick={onChange} role="switch" aria-checked={on} aria-label={label}>
      <span className="wake-toggle-knob" />
    </button>
  );
}

function WakeOS({ view, setView, controls }: WakeOSProps) {
  const { state, actions } = useAppContext();
  const { tasks, archive, mood, unrest } = state;

  const [page, setPage] = useState(0);
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const graveCount = useMemo(() => tasks.filter(isGraveState).length, [tasks]);
  const pageCount = Math.max(1, Math.ceil(tasks.length / PAGE_SIZE));

  useEffect(() => {
    if (page > pageCount - 1) setPage(pageCount - 1);
  }, [page, pageCount]);

  const pageTasks = tasks.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    actions.createTask(trimmed);
    setTitle('');
    setView('ledger');
    setPage(Math.ceil((tasks.length + 1) / PAGE_SIZE) - 1);
    inputRef.current?.focus();
  };

  const summon = (
    <form className="wake-summon" onSubmit={submit}>
      <input
        ref={inputRef}
        className="wake-summon-input"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Summon a task…"
        maxLength={500}
        aria-label="New task title"
      />
      <button className="wake-summon-btn" type="submit" aria-label="Summon task" title="Summon task">
        <Icon path={ICONS.plus} />
      </button>
    </form>
  );

  // tier breakdown for the stats view
  const breakdown = useMemo(() => {
    const b = { fresh: 0, lingering: 0, old: 0, abandoned: 0 };
    tasks.forEach((t) => {
      const tier = calculateTier(t);
      if (tier && tier in b) b[tier as keyof typeof b] += 1;
      else b.fresh += 1;
    });
    return b;
  }, [tasks]);

  return (
    <div className="wake-os">
      <aside className="wake-sidebar">
        <div className="wake-logo">
          <Icon path={ICONS.moon} filled />
        </div>
        <nav className="wake-nav" aria-label="Views">
          {NAV.map((n) => (
            <button
              key={n.view}
              type="button"
              className={`wake-nav-item ${view === n.view ? 'is-active' : ''}`}
              title={n.label}
              aria-label={n.label}
              aria-current={view === n.view}
              onClick={() => setView(n.view)}
            >
              <Icon path={n.icon} />
            </button>
          ))}
        </nav>
      </aside>

      <section className="wake-main">
        <header className="wake-header">
          <div className="wake-brand">
            <h1 className="wake-wordmark">WAKE</h1>
            <span className="wake-sub">{SUBTITLE[view]}</span>
          </div>
          <div className="wake-telemetry">
            <span className="wake-pill" title="Accumulated unrest">
              <i className="wake-pill-dot" /> Unrest {unrest}
            </span>
            <span className={`wake-pill wake-pill--mood wake-pill--${mood.toLowerCase()}`}>{mood}</span>
            <span className="wake-dots" aria-hidden="true"><i /><i /></span>
          </div>
        </header>

        {/* ---------- LEDGER ---------- */}
        {view === 'ledger' && (
          <>
            <div className="wake-toolbar">
              <span className="wake-count">
                {tasks.length} active{graveCount > 0 ? ` · ${graveCount} restless` : ''}
              </span>
              {summon}
            </div>
            {tasks.length === 0 ? (
              <div className="wake-empty">
                <div className="wake-empty-glyph" aria-hidden="true">☾</div>
                <p className="wake-empty-title">The ledger is quiet.</p>
                <p className="wake-empty-sub">Summon a task above to begin the watch.</p>
              </div>
            ) : (
              <div className="wake-grid" key={page}>
                {pageTasks.map((task, i) => (
                  <TaskCard key={task.id} task={task} index={i} mood={mood} />
                ))}
              </div>
            )}
            {pageCount > 1 && (
              <div className="wake-pager">
                <button type="button" className="wake-pager-arrow" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} aria-label="Previous page">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
                </button>
                <div className="wake-pager-dots">
                  {Array.from({ length: pageCount }).map((_, i) => (
                    <button key={i} type="button" className={`wake-pager-dot ${i === page ? 'is-active' : ''}`} onClick={() => setPage(i)} aria-label={`Page ${i + 1}`} aria-current={i === page} />
                  ))}
                </div>
                <button type="button" className="wake-pager-arrow" onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))} disabled={page === pageCount - 1} aria-label="Next page">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
                </button>
              </div>
            )}
          </>
        )}

        {/* ---------- HOME ---------- */}
        {view === 'home' && (
          <div className="wake-home">
            <div className="wake-home-hero">
              <div>
                <p className="wake-home-greet">Keeping watch.</p>
                <p className="wake-home-mood">The house feels <strong>{mood.toLowerCase()}</strong>.</p>
              </div>
              <div className="wake-home-unrest">
                <span className="wake-home-unrest-num">{unrest}</span>
                <span className="wake-home-unrest-label">Unrest</span>
              </div>
            </div>
            <div className="wake-stat-row">
              <button type="button" className="wake-stat" onClick={() => setView('ledger')}>
                <span className="wake-stat-num">{tasks.length}</span>
                <span className="wake-stat-label">Active</span>
              </button>
              <button type="button" className="wake-stat" onClick={() => setView('ledger')}>
                <span className="wake-stat-num wake-stat-num--warn">{graveCount}</span>
                <span className="wake-stat-label">Restless</span>
              </button>
              <button type="button" className="wake-stat" onClick={() => setView('archive')}>
                <span className="wake-stat-num">{archive.length}</span>
                <span className="wake-stat-label">At rest</span>
              </button>
            </div>
            {summon}
          </div>
        )}

        {/* ---------- ARCHIVE ---------- */}
        {view === 'archive' && (
          archive.length === 0 ? (
            <div className="wake-empty">
              <div className="wake-empty-glyph" aria-hidden="true">✦</div>
              <p className="wake-empty-title">Nothing laid to rest.</p>
              <p className="wake-empty-sub">Tasks you lay to rest are remembered here.</p>
            </div>
          ) : (
            <div className="wake-grid" key="archive">
              {archive.slice(-6).reverse().map((task, i) => (
                <TaskCard key={task.id} task={task} index={i} mood={mood} archived />
              ))}
            </div>
          )
        )}

        {/* ---------- STATS ---------- */}
        {view === 'stats' && (
          <div className="wake-stats">
            <div className="wake-meter">
              <div className="wake-meter-head">
                <span>Unrest</span>
                <span className="wake-meter-val">{unrest}</span>
              </div>
              <div className="wake-meter-bar">
                <span className={`wake-meter-fill wake-meter-fill--${mood.toLowerCase()}`} style={{ width: `${Math.min(100, unrest)}%` }} />
              </div>
              <p className="wake-meter-note">Unrest rises as tasks are neglected. Lay them to rest to quiet the house.</p>
            </div>
            <div className="wake-break">
              {([
                ['Fresh', breakdown.fresh, 'calm'],
                ['Lingering', breakdown.lingering, 'warn'],
                ['Old', breakdown.old, 'warn2'],
                ['Abandoned', breakdown.abandoned, 'danger'],
              ] as const).map(([label, n, tone]) => (
                <div key={label} className="wake-break-row">
                  <span className="wake-break-label">{label}</span>
                  <div className="wake-break-bar">
                    <span className={`wake-card-bar-fill wake-card-bar-fill--${tone}`} style={{ width: `${tasks.length ? (n / tasks.length) * 100 : 0}%` }} />
                  </div>
                  <span className="wake-break-num">{n}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------- SETTINGS ---------- */}
        {view === 'settings' && (
          <div className="wake-settings">
            <div className="wake-setting">
              <div>
                <p className="wake-setting-title">Barn light</p>
                <p className="wake-setting-sub">The pull-cord lamp above the desk.</p>
              </div>
              <Toggle on={controls.lampOn} onChange={controls.onToggleLamp} label="Barn light" />
            </div>
            <div className="wake-setting">
              <div>
                <p className="wake-setting-title">Companion chatter</p>
                <p className="wake-setting-sub">Let the ghost narrate — and misbehave.</p>
              </div>
              <Toggle on={controls.chatter} onChange={controls.onToggleChatter} label="Companion chatter" />
            </div>
            <div className="wake-setting">
              <div>
                <p className="wake-setting-title">Calm motion</p>
                <p className="wake-setting-sub">Reduce animation and the camera drift.</p>
              </div>
              <Toggle on={controls.calm} onChange={controls.onToggleCalm} label="Calm motion" />
            </div>
            <p className="wake-settings-foot">WAKE · a watch kept by candlelight.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default WakeOS;

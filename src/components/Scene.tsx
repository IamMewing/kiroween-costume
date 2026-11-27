// Wake - Scene
// Orchestrates the whole experience: a .stage that holds the barn photo
// and the in-glass Screen and dollies the "camera" toward the monitor on
// click; a controlled pendant lamp; and a ghost that narrates the app and
// occasionally sneaks off to flick the lamp. Everything the sub-components
// need is derived here from the app context.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { getScreenRect, getMonitorRect, SCREEN_ASPECT } from '../utils/screenHotspot';
import { isGraveState } from '../utils/graveState';
import { usePrefersReducedMotion } from '../utils/useReducedMotion';
import BarnScene from './BarnScene';
import Screen from './Screen';
import GhostCompanion from './GhostCompanion';
import { WakeView } from './WakeOS';
import { Mood, Task } from '../types';

interface Pos {
  x: number;
  y: number;
}

function useViewport() {
  const [vp, setVp] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return vp;
}

function designSize(w: number, h: number) {
  let dw = Math.min(880, w * 0.7, h * 0.76 * SCREEN_ASPECT);
  dw = Math.max(dw, 420);
  return { dw, dh: dw / SCREEN_ASPECT };
}

// Contextual narrator lines. First line is the "headline" for the state.
function narratorLines(opts: {
  view: WakeView;
  tasks: Task[];
  archiveLen: number;
  unrest: number;
  mood: Mood;
  grave: number;
  zoomed: boolean;
}): string[] {
  const { view, tasks, archiveLen, unrest, mood, grave, zoomed } = opts;

  if (!zoomed) {
    return [
      'Psst — click the monitor. Come closer.',
      'The screen is lonely over here…',
      'Tap the old monitor. I dare you.',
    ];
  }

  if (view === 'settings') {
    return [
      'Careful with that light switch…',
      'Turn my chatter off? Rude. But fair.',
      'Calm motion is for the faint of heart. 👻',
    ];
  }
  if (view === 'archive') {
    return archiveLen === 0
      ? ['No souls at rest yet. Everyone\'s still working.', 'Lay a task to rest and it sleeps here.']
      : [`${archiveLen} laid to rest. They sleep soundly.`, 'Shh… the finished ones are dreaming.'];
  }
  if (view === 'stats') {
    return [
      `Unrest sits at ${unrest}. ${unrest > 60 ? 'Yikes.' : 'Not bad.'}`,
      'Neglect feeds the unrest. I feed on the unrest. 😋',
    ];
  }

  // ledger / home
  if (tasks.length === 0) {
    return [
      'The ledger\'s empty! Summon a task — I get bored otherwise.',
      'Nothing to do? Suspicious. Type something up top.',
      'If you stay idle, I start touching things… 🕯️',
    ];
  }
  if (grave > 0) {
    return [
      `${grave} task${grave > 1 ? 's have' : ' has'} gone restless. Tend to them before they wander.`,
      'Something in here is rattling. Lay the old ones to rest.',
      mood === 'HAUNTED' ? 'It\'s getting loud in here. I don\'t love it.' : 'The restless ones are watching you back.',
    ];
  }
  return [
    `${tasks.length} on the watch. Hover a card — I tucked buttons in there.`,
    'Finish one and I\'ll do a little happy float.',
    mood === 'CALM' ? 'Cozy. Quiet. Just how I like it. ✨' : 'Keep at it — the house is listening.',
  ];
}

function DevTools() {
  return (
    <div className="dev-tools">
      <details className="dev-tools-panel">
        <summary className="dev-tools-toggle">DEV: Seed Test Data</summary>
        <div className="dev-tools-buttons">
          <button onClick={() => (window as any).seedTestData?.calm()}>Seed CALM</button>
          <button onClick={() => (window as any).seedTestData?.uneasy()}>Seed UNEASY</button>
          <button onClick={() => (window as any).seedTestData?.haunted()}>Seed HAUNTED</button>
          <button onClick={() => (window as any).seedTestData?.degradation()}>Seed 20 Tasks</button>
          <button onClick={() => (window as any).seedTestData?.clear()}>Clear All</button>
        </div>
      </details>
    </div>
  );
}

function Scene() {
  const { state, actions } = useAppContext();
  const { tasks, archive, mood, unrest } = state;
  const prefersReduced = usePrefersReducedMotion();
  const { w: vw, h: vh } = useViewport();

  const [zoomed, setZoomed] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [view, setView] = useState<WakeView>('ledger');
  const [chatter, setChatter] = useState(true);
  const [calm, setCalm] = useState(false);

  const reduced = prefersReduced || calm;

  const { dw, dh } = designSize(vw, vh);
  const glass = getScreenRect(vw, vh);
  const monitor = getMonitorRect(vw, vh);
  const grave = useMemo(() => tasks.filter(isGraveState).length, [tasks]);

  // ---- camera transform (dolly toward the glass centre) ----
  const F = dw / glass.width;
  const pcx = glass.left + glass.width / 2;
  const pcy = glass.top + glass.height / 2;
  const tx = vw / 2 - pcx * F;
  const ty = vh / 2 - pcy * F;
  const stageTransform = zoomed ? `translate(${tx}px, ${ty}px) scale(${F})` : 'none';

  // ---- exit on Escape ----
  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  // ---- ghost: where it should sit ----
  const besideScreen: Pos = useMemo(() => {
    const boxRight = vw / 2 + dw / 2;
    let x = boxRight + 14;
    if (x + 84 > vw - 6) x = vw - 84 - 6;
    const y = Math.max(16, vh / 2 - dh * 0.32);
    return { x, y };
  }, [vw, vh, dw, dh]);

  const [mischiefPos, setMischiefPos] = useState<Pos | null>(null);
  const [mischiefMsg, setMischiefMsg] = useState<string | null>(null);
  const controlledPos = mischiefPos ?? (zoomed ? besideScreen : null);

  // Live values for the mischief loop (so it never re-subscribes mid-run).
  const live = useRef({ vw, vh, zoomed, reduced, chatter });
  live.current = { vw, vh, zoomed, reduced, chatter };

  // ---- mischief loop: drift to the lamp and flick it off ----
  useEffect(() => {
    let timer: number;
    let cancelled = false;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const run = async () => {
      if (cancelled) return;
      const l = live.current;
      if (!l.chatter || document.hidden || l.zoomed || l.reduced) {
        schedule();
        return;
      }
      const lampPos: Pos = { x: l.vw / 2 - 37, y: Math.max(12, l.vh * 0.13) };
      setMischiefPos(lampPos);
      setMischiefMsg('brb… something shiny caught my eye 🕯️');
      await wait(1000);
      if (cancelled) return;
      setLampOn(false);
      setMischiefMsg('boo! lights out. 👻');
      await wait(1600);
      if (cancelled) return;
      setLampOn(true);
      setMischiefMsg('hehe — carry on. ✨');
      await wait(900);
      if (cancelled) return;
      setMischiefPos(null);
      setMischiefMsg(null);
      schedule();
    };
    const schedule = () => {
      timer = window.setTimeout(run, 24000 + Math.random() * 16000);
    };
    schedule();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // ---- narrator rotation ----
  const lines = useMemo(
    () => narratorLines({ view, tasks, archiveLen: archive.length, unrest, mood, grave, zoomed }),
    [view, tasks, archive.length, unrest, mood, grave, zoomed]
  );
  const [lineIdx, setLineIdx] = useState(0);
  useEffect(() => {
    setLineIdx(0);
  }, [view, tasks.length === 0, zoomed, grave > 0, mood]);
  useEffect(() => {
    if (lines.length <= 1) return;
    const id = window.setInterval(() => setLineIdx((i) => (i + 1) % lines.length), 6800);
    return () => clearInterval(id);
  }, [lines]);

  const baseMsg = chatter ? lines[lineIdx % lines.length] : null;
  const message = mischiefMsg ?? baseMsg;

  const onLampChange = useCallback(
    (on: boolean) => {
      setLampOn(on);
      actions.flipSwitch();
    },
    [actions]
  );

  const controls = useMemo(
    () => ({
      lampOn,
      onToggleLamp: () => setLampOn((v) => !v),
      chatter,
      onToggleChatter: () => setChatter((v) => !v),
      calm,
      onToggleCalm: () => setCalm((v) => !v),
    }),
    [lampOn, chatter, calm]
  );

  return (
    <div className={`app app--${mood.toLowerCase()} ${zoomed ? 'is-zoomed' : ''} ${calm ? 'is-calm' : ''}`}>
      <div
        className="stage"
        style={{ transform: stageTransform, transition: reduced ? 'none' : undefined }}
      >
        <BarnScene mood={mood} lampOn={lampOn} onLampChange={onLampChange} />
        <div
          className="scene-veil"
          style={{ ['--veil-cx' as string]: `${(pcx / vw) * 100}%`, ['--veil-cy' as string]: `${(pcy / vh) * 100}%` }}
          onClick={() => zoomed && setZoomed(false)}
          aria-hidden={!zoomed}
        />
        <Screen vw={vw} vh={vh} designW={dw} designH={dh} view={view} setView={setView} controls={controls} />
      </div>

      {!zoomed && (
        <button
          type="button"
          className="monitor-hotspot"
          style={{ left: monitor.left, top: monitor.top, width: monitor.width, height: monitor.height }}
          onClick={() => setZoomed(true)}
          aria-label="Step up to the WAKE monitor"
        />
      )}

      {zoomed && (
        <button type="button" className="scene-exit" onClick={() => setZoomed(false)} aria-label="Step back">
          &times;
        </button>
      )}

      <GhostCompanion mood={mood} message={message} controlledPos={controlledPos} reducedMotion={reduced} />

      {import.meta.env.DEV && <DevTools />}
    </div>
  );
}

export default Scene;

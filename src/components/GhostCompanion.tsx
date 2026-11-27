// Wake - Ghost Companion
// A soft 3D-styled ghost that narrates the app and can be dragged
// anywhere. When the scene gives it a controlledPos (parked beside the
// zoomed screen, or off on a mischief errand to the lamp) it glides there
// and drag is suspended; otherwise it roams and is draggable. A speech
// bubble shows whatever the scene wants it to say.

import { useEffect, useRef, useState } from 'react';
import { Mood } from '../types';
import { usePrefersReducedMotion } from '../utils/useReducedMotion';

interface Pos {
  x: number;
  y: number;
}

interface GhostCompanionProps {
  mood: Mood;
  message?: string | null;
  controlledPos?: Pos | null;
  reducedMotion?: boolean;
}

const GHOST_W = 74;
const GHOST_H = 74;

const BODY_PATH =
  'M50 6 C30 6 15 22 15 44 C15 54 14 62 15 70 C17 80 20 90 24 90 ' +
  'C28 90 29 80 33 80 C37 80 38 91 41.5 91 C45 91 46 81 50 81 ' +
  'C54 81 55 91 58.5 91 C62 91 63 80 67 80 C71 80 72 90 76 90 ' +
  'C80 90 83 80 85 70 C86 62 85 54 85 44 C85 22 70 6 50 6 Z';

function defaultPos(): Pos {
  if (typeof window === 'undefined') return { x: 200, y: 200 };
  return { x: window.innerWidth - GHOST_W - 56, y: window.innerHeight - GHOST_H - 90 };
}

function GhostCompanion({ mood, message, controlledPos, reducedMotion: reducedProp }: GhostCompanionProps) {
  const prefersReduced = usePrefersReducedMotion();
  const reducedMotion = reducedProp ?? prefersReduced;

  const rootRef = useRef<HTMLDivElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const drag = useRef<{ dx: number; dy: number; id: number } | null>(null);

  const [freePos, setFreePos] = useState<Pos>(defaultPos);
  const [dragging, setDragging] = useState(false);

  const controlled = controlledPos != null;
  const pos = controlled ? (controlledPos as Pos) : freePos;

  useEffect(() => {
    const onResize = () =>
      setFreePos((p) => ({
        x: Math.min(p.x, window.innerWidth - GHOST_W),
        y: Math.min(p.y, window.innerHeight - GHOST_H),
      }));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Eyes drift toward the cursor (not while dragging / reduced-motion).
  useEffect(() => {
    if (reducedMotion) return;
    function onMove(e: PointerEvent) {
      if (drag.current || !eyesRef.current || !rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.42;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const amt = (Math.min(dist, 500) / 500) * 2;
      eyesRef.current.style.transform = `translate(${(dx / dist) * amt}px, ${(dy / dist) * amt}px)`;
    }
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  function onPointerDown(e: React.PointerEvent) {
    if (controlled) return;
    drag.current = { dx: e.clientX - freePos.x, dy: e.clientY - freePos.y, id: e.pointerId };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const x = Math.max(0, Math.min(e.clientX - d.dx, window.innerWidth - GHOST_W));
    const y = Math.max(0, Math.min(e.clientY - d.dy, window.innerHeight - GHOST_H));
    setFreePos({ x, y });
  }

  function endDrag(e: React.PointerEvent) {
    if (drag.current?.id === e.pointerId) {
      drag.current = null;
      setDragging(false);
    }
  }

  // Glide transition is on whenever the ghost is NOT being hand-dragged.
  const gliding = !dragging && !reducedMotion;

  return (
    <div
      ref={rootRef}
      className={`ghost-companion ghost-companion--${mood.toLowerCase()} ${dragging ? 'ghost-companion--held' : ''} ${gliding ? 'is-gliding' : ''} ${controlled ? 'is-parked' : ''}`}
      style={{ left: pos.x, top: pos.y, width: GHOST_W, height: GHOST_H }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      role="img"
      aria-label="Ghost companion"
    >
      {message && (
        <div className="ghost-speech" key={message} role="status">
          {message}
        </div>
      )}

      <div className={`ghost-companion-float ${reducedMotion ? 'is-still' : ''}`}>
        <svg viewBox="0 0 100 100" width={GHOST_W} height={GHOST_H} className="ghost-companion-svg" aria-hidden="true">
          <defs>
            <radialGradient id="ghost-body" cx="40%" cy="32%" r="78%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#f6f3fc" />
              <stop offset="80%" stopColor="#e6e0f6" />
              <stop offset="100%" stopColor="#ccd1ef" />
            </radialGradient>
            <linearGradient id="ghost-skirt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="58%" stopColor="#aab8f2" stopOpacity="0" />
              <stop offset="100%" stopColor="#8aa6f2" stopOpacity="0.92" />
            </linearGradient>
            <radialGradient id="ghost-sheen" cx="38%" cy="26%" r="42%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <clipPath id="ghost-clip">
              <path d={BODY_PATH} />
            </clipPath>
          </defs>

          <path d={BODY_PATH} fill="url(#ghost-body)" className="ghost-companion-body" />
          <rect x="0" y="58" width="100" height="42" fill="url(#ghost-skirt)" clipPath="url(#ghost-clip)" />
          <ellipse cx="38" cy="28" rx="26" ry="22" fill="url(#ghost-sheen)" clipPath="url(#ghost-clip)" />

          <g ref={eyesRef} className="ghost-companion-eyes">
            <ellipse cx="41" cy="45" rx="4.6" ry="6.6" fill="#1b1622" />
            <ellipse cx="59" cy="45" rx="4.6" ry="6.6" fill="#1b1622" />
          </g>
          <ellipse cx="50" cy="61" rx="4" ry="5.6" fill="#1b1622" />
        </svg>
      </div>
    </div>
  );
}

export default GhostCompanion;

// Wake - Barn Room Scene
// Uses the agreed reference photograph directly as the room background.
// On top of it sit lightweight overlays: a drifting dust layer, the
// realistic pull-cord pendant lamp (its cord wired to the existing
// flipSwitch action), and a mood color-tint over the photo.

import { useEffect, useRef } from 'react';
import { Mood } from '../types';
import { usePrefersReducedMotion } from '../utils/useReducedMotion';
import { PullCordLamp } from './ui/pull-cord-lamp';
import barnImage from '../assets/barn-room.jpg';

interface Mote {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
}

function DustMotes({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const count = 55;
    const motes: Mote[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.4,
      speed: Math.random() * 8 + 3,
      drift: Math.random() * 2 - 1,
      phase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.3 + 0.08,
    }));

    const draw = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      motes.forEach((m) => {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 223, 210, ${m.opacity})`;
        ctx.fill();
      });
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      draw();
    };
    window.addEventListener('resize', handleResize);

    if (reducedMotion) {
      draw();
      return () => window.removeEventListener('resize', handleResize);
    }

    let frameId: number;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;

      motes.forEach((m) => {
        m.phase += delta * 0.6;
        m.y -= m.speed * delta * 0.1;
        m.x += Math.sin(m.phase) * m.drift * delta * 6;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
      });

      draw();
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="dust-motes-canvas" aria-hidden="true" />;
}

interface BarnSceneProps {
  mood: Mood;
  lampOn: boolean;
  onLampChange: (on: boolean) => void;
}

function BarnScene({ mood, lampOn, onLampChange }: BarnSceneProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      className="barn-photo-bg"
      style={{ backgroundImage: `url(${barnImage})` }}
    >
      <div className={`barn-photo-tint barn-photo-tint--${mood.toLowerCase()}`} aria-hidden="true" />
      <DustMotes reducedMotion={reducedMotion} />

      {/* Realistic pendant lamp hanging above the monitor. Its on/off
          state is controlled by the scene, so the ghost can flick it. */}
      <div className="barn-lamp-mount">
        <PullCordLamp
          size="fill"
          shade="dome"
          bulb="clear"
          finish="aluminium"
          warmth={2400}
          cord={1.3}
          light={62}
          label="Barn light"
          on={lampOn}
          onChange={onLampChange}
        />
      </div>
    </div>
  );
}

export default BarnScene;

// Wake - CRT Screen (click-to-zoom)
// The physical monitor is the one in the barn-room photo itself - we
// don't draw our own casing over it. This component only renders the
// glowing "screen" layer and positions it exactly over the photo's
// painted screen, tiny and unobtrusive, showing the real (live) app
// content at a glance. Clicking the screen or the monitor housing
// smoothly zooms that same content up to a large, legible, centered
// view; clicking the backdrop, the close button, or Escape zooms back
// out. One continuous DOM node - the same real task list - the whole
// time, just translated/scaled between the two states.

import { ReactNode, useEffect, useState } from 'react';
import { Mood } from '../types';
import { usePrefersReducedMotion } from '../utils/useReducedMotion';
import { getMonitorRect, getScreenRect, Rect, SCREEN_ASPECT } from '../utils/screenHotspot';

interface CRTMonitorProps {
  mood: Mood;
  children: ReactNode;
}

function getViewportSize() {
  if (typeof window === 'undefined') return { width: 1280, height: 800 };
  return { width: window.innerWidth, height: window.innerHeight };
}

function getZoomedTarget(viewportW: number, viewportH: number) {
  // Keep the zoom box at the glass's own aspect ratio so the single
  // uniform scale that drives the animation fills the glass exactly in
  // the idle state and never stretches the app content.
  let width = Math.min(780, viewportW * 0.92);
  let height = width / SCREEN_ASPECT;
  if (height > viewportH * 0.84) {
    height = viewportH * 0.84;
    width = height * SCREEN_ASPECT;
  }
  return {
    width,
    height,
    left: (viewportW - width) / 2,
    top: (viewportH - height) / 2,
  };
}

function CRTMonitor({ mood, children }: CRTMonitorProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [isZoomed, setIsZoomed] = useState(false);
  const [viewport, setViewport] = useState(getViewportSize);

  useEffect(() => {
    const handleResize = () => setViewport(getViewportSize());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isZoomed) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsZoomed(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isZoomed]);

  const screenRect: Rect = getScreenRect(viewport.width, viewport.height);
  const monitorRect: Rect = getMonitorRect(viewport.width, viewport.height);
  const zoomed = getZoomedTarget(viewport.width, viewport.height);

  const target = isZoomed
    ? { left: zoomed.left, top: zoomed.top, width: zoomed.width, height: zoomed.height }
    : screenRect;

  const scale = target.width / zoomed.width;

  return (
    <>
      {isZoomed && (
        <div
          className="screen-zoom-backdrop"
          onClick={() => setIsZoomed(false)}
          aria-hidden="true"
        />
      )}

      <div
        className={`screen-zoom screen-zoom--${mood.toLowerCase()} ${
          isZoomed ? 'screen-zoom--active' : ''
        }`}
        style={{
          width: zoomed.width,
          height: zoomed.height,
          transform: `translate(${target.left}px, ${target.top}px) scale(${scale})`,
          transition: reducedMotion ? 'none' : undefined,
        }}
      >
        <div className="screen-zoom-inner">
          <div className="screen-zoom-scanlines" aria-hidden="true" />
          <div className="screen-zoom-vignette" aria-hidden="true" />
          <div className="screen-zoom-content">{children}</div>
        </div>

        {isZoomed && (
          <button
            type="button"
            className="screen-zoom-close"
            onClick={() => setIsZoomed(false)}
            aria-label="Close the screen"
          >
            &times;
          </button>
        )}
      </div>

      {!isZoomed && (
        <button
          type="button"
          className="screen-zoom-hotspot"
          style={{
            left: monitorRect.left,
            top: monitorRect.top,
            width: monitorRect.width,
            height: monitorRect.height,
          }}
          onClick={() => setIsZoomed(true)}
          aria-label="Open the WAKE screen"
        />
      )}
    </>
  );
}

export default CRTMonitor;

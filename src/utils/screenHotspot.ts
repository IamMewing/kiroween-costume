// Wake - Screen Hotspot Geometry
// The barn-room photo (src/assets/barn-room.jpg) is used as a fixed,
// full-bleed background with CSS `background-size: cover` /
// `background-position: center 40%`. These constants describe, as
// fractions of the photo's own pixel dimensions, where its painted
// CRT screen and outer monitor housing sit - measured directly
// against the image. Given the current viewport size, computeRect()
// reproduces the browser's "cover" cropping math so a DOM overlay can
// be placed exactly on top of the photo's screen at any window size.

export const IMAGE_NATURAL_SIZE = { width: 2200, height: 1228 };

// Vertical anchor used by `background-position: center 40%`.
export const IMAGE_ANCHOR_Y = 0.4;

// Tight box around just the dark screen glass (for the overlay that
// shows live app content). Measured against the photo by detecting the
// bright bezel surrounding the glass hole.
export const SCREEN_FRACTIONS = {
  left: 0.449,
  top: 0.421,
  right: 0.551,
  bottom: 0.553,
};

// Looser box around the whole monitor housing (bezel included), used
// as a more forgiving click target - "click the screen or the monitor".
export const MONITOR_FRACTIONS = {
  left: 0.4,
  top: 0.335,
  right: 0.6,
  bottom: 0.615,
};

// The glass's width:height ratio in the photo's own pixels. The zoomed
// view matches this so scaling the overlay up or down never distorts the
// app content and always fills the glass exactly.
export const SCREEN_ASPECT =
  ((SCREEN_FRACTIONS.right - SCREEN_FRACTIONS.left) * IMAGE_NATURAL_SIZE.width) /
  ((SCREEN_FRACTIONS.bottom - SCREEN_FRACTIONS.top) * IMAGE_NATURAL_SIZE.height);

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Reproduces CSS `background-size: cover` to find the rendered (possibly
 * cropped) rect of the photo within a container of the given size. */
function coverRect(containerW: number, containerH: number) {
  const containerRatio = containerW / containerH;
  const imgRatio = IMAGE_NATURAL_SIZE.width / IMAGE_NATURAL_SIZE.height;

  let renderW: number;
  let renderH: number;

  if (imgRatio > containerRatio) {
    renderH = containerH;
    renderW = containerH * imgRatio;
  } else {
    renderW = containerW;
    renderH = containerW / imgRatio;
  }

  const offsetX = (containerW - renderW) / 2;
  const offsetY = (containerH - renderH) * IMAGE_ANCHOR_Y;

  return { renderW, renderH, offsetX, offsetY };
}

function fractionsToRect(
  fractions: { left: number; top: number; right: number; bottom: number },
  containerW: number,
  containerH: number
): Rect {
  const { renderW, renderH, offsetX, offsetY } = coverRect(containerW, containerH);

  return {
    left: offsetX + fractions.left * renderW,
    top: offsetY + fractions.top * renderH,
    width: (fractions.right - fractions.left) * renderW,
    height: (fractions.bottom - fractions.top) * renderH,
  };
}

export function getScreenRect(containerW: number, containerH: number): Rect {
  return fractionsToRect(SCREEN_FRACTIONS, containerW, containerH);
}

export function getMonitorRect(containerW: number, containerH: number): Rect {
  return fractionsToRect(MONITOR_FRACTIONS, containerW, containerH);
}

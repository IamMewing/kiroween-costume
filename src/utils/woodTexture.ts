// Wake - Procedural Wood Texture
// Generates a dark wood-plank texture on a <canvas> at runtime so the
// barn scene needs no external image assets. Fully original, code-drawn.

import * as THREE from 'three';

interface WoodTextureOptions {
  baseColor?: string;
  grainColor?: string;
  seamColor?: string;
  plankHeight?: number;
  repeatX?: number;
  repeatY?: number;
}

export function createWoodTexture(options: WoodTextureOptions = {}): THREE.CanvasTexture {
  const {
    baseColor = '#241711',
    grainColor = '#140d08',
    seamColor = '#0a0603',
    plankHeight = 64,
    repeatX = 2,
    repeatY = 3,
  } = options;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Base fill
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  // Horizontal plank seams
  ctx.strokeStyle = seamColor;
  ctx.lineWidth = 2;
  for (let y = plankHeight; y < size; y += plankHeight) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Vertical grain streaks, randomized but deterministic-looking
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const h = 10 + Math.random() * 40;
    const alpha = 0.04 + Math.random() * 0.1;

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = grainColor;
    ctx.lineWidth = 1 + Math.random();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 3, y + h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Soft vignette so plank edges recede into shadow
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.2,
    size / 2,
    size / 2,
    size * 0.75
  );
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

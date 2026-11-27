// Wake - Procedural Cobweb Texture
// Draws a simple radial cobweb on a transparent canvas at runtime -
// no external image assets, fully original.

import * as THREE from 'three';

export function createCobwebTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const cx = 8;
  const cy = 8;
  const maxR = size * 1.3;
  const strands = 9;

  ctx.strokeStyle = 'rgba(220, 215, 200, 0.5)';
  ctx.lineWidth = 1;

  // Radial strands from the corner anchor
  const angles: number[] = [];
  for (let i = 0; i <= strands; i++) {
    angles.push((Math.PI / 2) * (i / strands));
  }

  angles.forEach((angle) => {
    const x = cx + Math.cos(angle) * maxR;
    const y = cy + Math.sin(angle) * maxR;
    ctx.globalAlpha = 0.35 + Math.random() * 0.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
  });

  // Concentric connecting arcs (slightly irregular, like sagging silk)
  const rings = 6;
  for (let r = 1; r <= rings; r++) {
    const radius = (r / rings) * maxR * 0.9;
    ctx.globalAlpha = 0.25 + Math.random() * 0.15;
    ctx.beginPath();
    for (let i = 0; i <= angles.length - 1; i++) {
      const sag = Math.sin(i * 1.7) * radius * 0.04;
      const a = angles[i];
      const x = cx + Math.cos(a) * (radius + sag);
      const y = cy + Math.sin(a) * (radius + sag);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

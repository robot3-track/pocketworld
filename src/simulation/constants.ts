import { FlowerKind, TerrariumToggles } from './types';

/** Logical canvas & SVG coordinate dimensions for the apothecary jar. */
export const JAR_W = 520;
export const JAR_H = 540;

/** SVG path data for the curved apothecary jar silhouette. */
export const JAR_INTERIOR_SVG_PATH =
  'M190 92 L330 92 C330 122 336 134 356 148 C418 188 444 240 444 316 C444 418 404 488 260 488 C116 488 76 418 76 316 C76 240 102 188 164 148 C184 134 190 122 190 92 Z';

export const DEFAULT_TOGGLES: TerrariumToggles = {
  sun: true,
  rain: false,
  bees: true,
  critters: true,
};

export const FLOWER_STYLES: Record<FlowerKind, { petals: string[]; center: string }> = {
  daisy: { petals: ['#FFFDF7', '#FFF3DF'], center: '#F7C948' },
  tulip: { petals: ['#EE8C77', '#F2A391', '#E37D69'], center: '#FDE49B' },
  buttercup: { petals: ['#F9D25B', '#FCE07E'], center: '#D47A5A' },
  lavender: { petals: ['#C7B4DF', '#B8A2D6'], center: '#FFF4C7' },
};

export const MUSHROOM_CAPS = ['#D47A5A', '#DF8B6B', '#C96D52', '#E29E6E'];

export const PEBBLE_PALETTE = ['#C8B9A6', '#B9A693', '#D49E7A', '#9EA7A2', '#DCCFBE'];

/**
 * Traces the exact apothecary jar interior path on a 2D canvas context
 * for clipping the ecosystem simulation inside the glass walls.
 */
export function buildJarInteriorPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(190, 92);
  ctx.lineTo(330, 92);
  ctx.bezierCurveTo(330, 122, 336, 134, 356, 148);
  ctx.bezierCurveTo(418, 188, 444, 240, 444, 316);
  ctx.bezierCurveTo(444, 418, 404, 488, 260, 488);
  ctx.bezierCurveTo(116, 488, 76, 418, 76, 316);
  ctx.bezierCurveTo(76, 240, 102, 188, 164, 148);
  ctx.bezierCurveTo(184, 134, 190, 122, 190, 92);
  ctx.closePath();
}

/**
 * Smooth rolling moss hill surface Y coordinate for any X inside the jar.
 */
export function getMossY(x: number): number {
  const t = (x - 260) / 184; // -1..1 across jar width
  // Slight gentle dip around center-right so rain puddles naturally pool there
  return 378 - t * t * 10 + Math.sin(t * 2.1 - 0.35) * 9;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpColor(hexA: string, hexB: string, t: number): string {
  const u = clamp(t, 0, 1);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(lerp(ar, br, u));
  const g = Math.round(lerp(ag, bg, u));
  const bl = Math.round(lerp(ab, bb, u));
  return `rgb(${r}, ${g}, ${bl})`;
}

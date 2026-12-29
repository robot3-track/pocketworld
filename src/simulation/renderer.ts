import { buildJarInteriorPath, clamp, getMossY, JAR_H, JAR_W, lerp, lerpColor } from './constants';
import { Critter, TerrariumRenderState } from './types';

/**
 * Draws the complete storybook terrarium scene inside the clipped jar interior.
 * Kept pure and stateless so simulation logic lives separately in engine.ts.
 */
export function renderTerrarium(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  ctx.clearRect(0, 0, JAR_W, JAR_H);

  ctx.save();
  buildJarInteriorPath(ctx);
  ctx.clip();

  drawSky(ctx, state);
  drawSunbeams(ctx, state);
  drawStarsAndFireflies(ctx, state);
  drawSoilAndMoss(ctx, state);
  drawPuddle(ctx, state);
  drawGrass(ctx, state, 0);
  drawBushes(ctx, state);
  drawMushrooms(ctx, state);
  drawFlowers(ctx, state);
  drawGrass(ctx, state, 1);
  drawCritters(ctx, state);
  drawBees(ctx, state);
  drawRainAndCloud(ctx, state);
  drawParticles(ctx, state);
  drawInnerVignette(ctx, state.sunLevel);

  ctx.restore();
}

function drawInnerVignette(ctx: CanvasRenderingContext2D, sunLevel: number): void {
  const innerGrad = ctx.createRadialGradient(260, 275, 110, 260, 290, 225);
  innerGrad.addColorStop(0, 'rgba(255,255,255,0)');
  innerGrad.addColorStop(0.84, 'rgba(255,255,255,0.03)');
  innerGrad.addColorStop(
    1,
    sunLevel > 0.4 ? 'rgba(92, 130, 122, 0.14)' : 'rgba(18, 24, 44, 0.34)'
  );
  ctx.fillStyle = innerGrad;
  ctx.fillRect(0, 0, JAR_W, JAR_H);
}

function drawSky(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  const { sunLevel, rainLevel, time } = state;
  const twilight = 1 - sunLevel;
  const overcast = rainLevel * sunLevel * 0.52;

  let top = lerpColor('#CBE8F6', '#212B4A', twilight);
  let bottom = lerpColor('#F4F8EE', '#3B4C74', twilight);
  if (overcast > 0.01) {
    top = lerpColor(top, '#B8CCD8', overcast);
    bottom = lerpColor(bottom, '#DDE7EC', overcast);
  }

  const grad = ctx.createLinearGradient(0, 92, 0, 400);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(70, 88, 380, 340);

  // Soft glowing sun disc peeking inside upper-left sky when sunny
  if (sunLevel > 0.04) {
    const sunAlpha = sunLevel * (1 - rainLevel * 0.55);
    ctx.save();
    ctx.globalAlpha = sunAlpha;
    const sx = 156;
    const sy = 196;
    const halo = ctx.createRadialGradient(sx, sy, 14, sx, sy, 74);
    halo.addColorStop(0, 'rgba(255, 241, 179, 0.9)');
    halo.addColorStop(0.5, 'rgba(253, 224, 126, 0.32)');
    halo.addColorStop(1, 'rgba(253, 224, 126, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sx, sy, 74, 0, Math.PI * 2);
    ctx.fill();

    // Cute sun face
    ctx.fillStyle = '#FCD96B';
    ctx.beginPath();
    ctx.arc(sx, sy, 22 + Math.sin(time * 1.8) * 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6B4F35';
    ctx.beginPath();
    ctx.arc(sx - 6.5, sy - 1, 2, 0, Math.PI * 2);
    ctx.arc(sx + 6.5, sy - 1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(235, 130, 108, 0.55)';
    ctx.beginPath();
    ctx.ellipse(sx - 10, sy + 3.5, 3.2, 1.9, 0, 0, Math.PI * 2);
    ctx.ellipse(sx + 10, sy + 3.5, 3.2, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6B4F35';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(sx, sy + 2.5, 4.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  // Soft crescent moon during twilight
  if (twilight > 0.25) {
    ctx.save();
    ctx.globalAlpha = clamp((twilight - 0.25) / 0.65, 0, 1);
    const mx = 160;
    const my = 198;
    ctx.fillStyle = '#FFF4C8';
    ctx.beginPath();
    ctx.arc(mx, my, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lerpColor('#242F50', '#2E3C63', 0.35);
    ctx.beginPath();
    ctx.arc(mx + 8, my - 5, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSunbeams(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  const beamStrength = state.sunLevel * (1 - state.rainLevel * 0.62);
  if (beamStrength <= 0.03) return;

  ctx.save();
  ctx.globalAlpha = beamStrength * (0.24 + Math.sin(state.time * 0.9) * 0.04);
  const beams = [
    [148, 224, 240, 390],
    [182, 210, 336, 395],
    [120, 232, 178, 385],
  ];
  for (const [x1, x2, x3, y2] of beams) {
    const grad = ctx.createLinearGradient(x1, 145, x3, y2);
    grad.addColorStop(0, 'rgba(255, 245, 190, 0.72)');
    grad.addColorStop(1, 'rgba(255, 245, 190, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x1 - 14, 145);
    ctx.lineTo(x2 - 14, 145);
    ctx.lineTo(x3 + 38, y2);
    ctx.lineTo(x3 - 26, y2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawStarsAndFireflies(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  const night = 1 - state.sunLevel;
  if (night <= 0.1) return;

  for (const s of state.stars) {
    const twinkle = 0.45 + 0.55 * Math.sin(state.time * 2.2 + s.phase);
    ctx.fillStyle = `rgba(255, 248, 214, ${night * twinkle * 0.85})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (night > 0.25) {
    const ffAlpha = clamp((night - 0.25) / 0.55, 0, 1);
    for (const f of state.fireflies) {
      const pulse = 0.55 + 0.45 * Math.sin(state.time * 3.1 + f.phase);
      const r = f.radius * (0.9 + pulse * 0.35);
      const glow = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, r * 5.2);
      glow.addColorStop(0, `rgba(255, 242, 156, ${ffAlpha * pulse * 0.92})`);
      glow.addColorStop(0.45, `rgba(255, 224, 118, ${ffAlpha * pulse * 0.34})`);
      glow.addColorStop(1, 'rgba(255, 224, 118, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r * 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 252, 222, ${ffAlpha * pulse})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSoilAndMoss(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  const { sunLevel, moisture, puddleLevel, floraHealth, pebbles, soilSpecks } = state;

  // 1. Background rolling soft sage hill for storybook depth
  ctx.beginPath();
  ctx.moveTo(74, 410);
  for (let x = 74; x <= 446; x += 12) {
    const t = (x - 260) / 184;
    const y = 362 - t * t * 14 + Math.cos(t * 2.5) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(446, 410);
  ctx.closePath();
  let backHill = lerpColor('#B4CEA1', '#8FB085', 1 - floraHealth);
  backHill = lerpColor(backHill, '#496356', (1 - sunLevel) * 0.55);
  ctx.fillStyle = backHill;
  ctx.fill();

  // 2. Drainage pebble sub-layer at very bottom
  ctx.fillStyle = lerpColor('#7D6556', '#463731', (1 - sunLevel) * 0.45);
  ctx.fillRect(74, 434, 372, 62);
  for (const p of pebbles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = lerpColor(p.color, '#5A555C', (1 - sunLevel) * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.ellipse(-p.rx * 0.28, -p.ry * 0.28, p.rx * 0.42, p.ry * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Rich moisture-reactive soil cross-section
  let soilColor =
    moisture < 0.55
      ? lerpColor('#B18868', '#7D5842', moisture / 0.55)
      : lerpColor('#7D5842', '#573D2F', (moisture - 0.55) / 0.45);
  soilColor = lerpColor(soilColor, '#3F302D', (1 - sunLevel) * 0.38);

  ctx.beginPath();
  ctx.moveTo(74, 444);
  for (let x = 74; x <= 446; x += 10) {
    ctx.lineTo(x, getMossY(x) + 18);
  }
  ctx.lineTo(446, 444);
  ctx.bezierCurveTo(380, 456, 140, 456, 74, 444);
  ctx.closePath();
  ctx.fillStyle = soilColor;
  ctx.fill();

  for (const sp of soilSpecks) {
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Pillowy moss top cap
  let mossTop = lerpColor('#C2BB85', '#87B477', clamp((moisture - 0.14) / 0.45, 0, 1));
  mossTop = lerpColor(mossTop, '#5D8662', puddleLevel * 0.65);
  mossTop = lerpColor(mossTop, '#4C6B5B', (1 - sunLevel) * 0.52);
  const mossUnder = lerpColor(mossTop, '#4F6C48', 0.25);

  ctx.beginPath();
  ctx.moveTo(74, getMossY(74));
  for (let x = 74; x <= 446; x += 8) {
    ctx.lineTo(x, getMossY(x));
  }
  for (let x = 446; x >= 74; x -= 12) {
    ctx.lineTo(x, getMossY(x) + 23 + Math.sin(x * 0.14) * 3.8);
  }
  ctx.closePath();
  ctx.fillStyle = mossUnder;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(74, getMossY(74));
  for (let x = 74; x <= 446; x += 8) {
    ctx.lineTo(x, getMossY(x));
  }
  for (let x = 446; x >= 74; x -= 12) {
    ctx.lineTo(x, getMossY(x) + 16 + Math.sin(x * 0.14) * 2.5);
  }
  ctx.closePath();
  ctx.fillStyle = mossTop;
  ctx.fill();

  // Soft sunlit ridge highlight along top moss edge
  ctx.strokeStyle =
    sunLevel > 0.4 ? 'rgba(232, 245, 200, 0.5)' : 'rgba(130, 165, 150, 0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 86; x <= 434; x += 10) {
    if (x === 86) ctx.moveTo(x, getMossY(x) + 2);
    else ctx.lineTo(x, getMossY(x) + 2);
  }
  ctx.stroke();
}

function drawPuddle(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  if (state.puddleLevel <= 0.04) return;
  const px = 266;
  const py = getMossY(px) + 7;
  const rx = 28 + state.puddleLevel * 68;
  const ry = 5 + state.puddleLevel * 9.5;

  ctx.save();
  ctx.fillStyle =
    state.sunLevel > 0.4 ? 'rgba(128, 192, 224, 0.82)' : 'rgba(92, 140, 184, 0.72)';
  ctx.beginPath();
  ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(225, 244, 255, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(px - rx * 0.2, py - ry * 0.2, rx * 0.46, ry * 0.36, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(235, 248, 255, ${r.alpha})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGrass(ctx: CanvasRenderingContext2D, state: TerrariumRenderState, layer: 0 | 1): void {
  const { floraHealth, puddleLevel, rainLevel, moisture, sunLevel, time, grass } = state;
  const droop = clamp((1 - floraHealth) * 0.7 + puddleLevel * 0.5, 0, 1);

  for (const g of grass) {
    if (g.layer !== layer) continue;
    const baseY = getMossY(g.x) + (layer === 1 ? 6 : 1);
    const height = g.baseHeight * (0.68 + floraHealth * 0.48);
    const sway = Math.sin(time * 1.9 + g.phase) * (rainLevel > 0.3 ? 6 : 3.6);
    const lean = g.lean + sway + droop * (g.lean >= 0 ? 11 : -11);
    const tipX = g.x + lean;
    const tipY = baseY - height * (1 - droop * 0.34);

    let color = layer === 0 ? '#6E9A68' : '#85B378';
    color = lerpColor(color, '#B3AE70', clamp((0.28 - moisture) * 3.5, 0, 0.75));
    color = lerpColor(color, '#466858', (1 - sunLevel) * 0.45);

    ctx.strokeStyle = color;
    ctx.lineWidth = g.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(g.x, baseY);
    ctx.quadraticCurveTo(g.x + lean * 0.25, baseY - height * 0.55, tipX, tipY);
    ctx.stroke();
  }
}

function drawBushes(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  const { bushes, sunLevel, time } = state;
  for (const b of bushes) {
    const by = getMossY(b.x) + 6;
    const sway = Math.sin(time * 1.5 + b.swayOffset) * 1.6;
    const bounceScale = 1 + Math.sin(b.nibbleBounce * Math.PI) * 0.1;

    ctx.save();
    ctx.translate(b.x, by);
    ctx.scale(b.scale * bounceScale, b.scale * (2 - bounceScale));

    ctx.fillStyle = lerpColor('#6D9A69', '#4A6957', (1 - sunLevel) * 0.5);
    ctx.beginPath();
    ctx.arc(-13 + sway * 0.4, -10, 14, 0, Math.PI * 2);
    ctx.arc(13 + sway * 0.4, -9, 13, 0, Math.PI * 2);
    ctx.arc(0 + sway * 0.5, -18, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = lerpColor('#86B67D', '#5B7C66', (1 - sunLevel) * 0.45);
    ctx.beginPath();
    ctx.arc(-4 + sway * 0.5, -20, 10, 0, Math.PI * 2);
    ctx.arc(9 + sway * 0.5, -13, 8, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < b.berries; i++) {
      const off = b.berryOffsets[i];
      ctx.fillStyle = sunLevel > 0.35 ? '#DE6D5C' : '#A95758';
      ctx.beginPath();
      ctx.arc(off.dx + sway * 0.6, off.dy, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 240, 230, 0.72)';
      ctx.beginPath();
      ctx.arc(off.dx + sway * 0.6 - 1.3, off.dy - 1.3, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawMushrooms(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  for (const m of state.mushrooms) {
    const my = getMossY(m.x) + 4;
    const wobble = Math.sin(m.wobble * Math.PI * 2) * 0.08 * m.wobble;
    ctx.save();
    ctx.translate(m.x, my);
    ctx.rotate(m.tilt + wobble);
    ctx.scale(m.scale, m.scale);

    // Soft rounded stem
    ctx.fillStyle = '#F6ECE0';
    ctx.beginPath();
    ctx.moveTo(-6.5, 0);
    ctx.quadraticCurveTo(-6, -16, -4.5, -20);
    ctx.lineTo(4.5, -20);
    ctx.quadraticCurveTo(6, -16, 6.5, 0);
    ctx.closePath();
    ctx.fill();

    if (m.hasFace) {
      ctx.fillStyle = '#5B4538';
      ctx.beginPath();
      ctx.arc(-2.5, -8.5, 1.25, 0, Math.PI * 2);
      ctx.arc(2.5, -8.5, 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(232, 134, 118, 0.55)';
      ctx.beginPath();
      ctx.arc(-4.3, -6.5, 1.4, 0, Math.PI * 2);
      ctx.arc(4.3, -6.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cozy terracotta spotted cap
    ctx.fillStyle = lerpColor(m.capColor, '#8A4E47', (1 - state.sunLevel) * 0.35);
    ctx.beginPath();
    ctx.moveTo(-16, -17);
    ctx.bezierCurveTo(-16, -34, 16, -34, 16, -17);
    ctx.quadraticCurveTo(0, -13, -16, -17);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 246, 234, 0.9)';
    ctx.beginPath();
    ctx.arc(-6, -24, 2.8, 0, Math.PI * 2);
    ctx.arc(5, -25, 2.3, 0, Math.PI * 2);
    ctx.arc(0, -19.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawFlowers(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  const { flowers, sunLevel, rainLevel, time } = state;

  for (const f of flowers) {
    const baseY = getMossY(f.x) + 3;
    const sway = Math.sin(time * 1.8 + f.swayOffset) * (4.2 + rainLevel * 2.5);
    const droopX = f.wilt * (f.swayOffset > Math.PI ? 10 : -10);
    const bounceLift = Math.sin(f.bounce * Math.PI) * 5;
    const headX = f.x + sway + droopX;
    const headY = baseY - f.stemHeight + f.wilt * 8 - bounceLift;

    // Stem
    ctx.strokeStyle = lerpColor('#639260', '#486352', (1 - sunLevel) * 0.45);
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x, baseY);
    ctx.quadraticCurveTo(f.x + sway * 0.35, baseY - f.stemHeight * 0.52, headX, headY);
    ctx.stroke();

    // Cute tiny side leaf
    ctx.save();
    ctx.translate(f.x + sway * 0.25, baseY - f.stemHeight * 0.4);
    ctx.rotate(f.swayOffset > Math.PI ? 0.55 : -0.55);
    ctx.fillStyle = lerpColor('#7BAE73', '#527359', (1 - sunLevel) * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Flower head
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate((sway + droopX) * 0.025);
    const s = 0.38 + f.bloom * 0.65 + f.pollenFlash * 0.14;
    ctx.scale(s, s);

    if (f.kind === 'daisy' || f.kind === 'buttercup') {
      const petals = f.kind === 'daisy' ? 6 : 5;
      ctx.fillStyle = f.petalColor;
      for (let i = 0; i < petals; i++) {
        const ang = (Math.PI * 2 * i) / petals;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang) * 8.2, Math.sin(ang) * 8.2, 6.2, 4.4, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = f.centerColor;
      ctx.beginPath();
      ctx.arc(0, 0, 6.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.kind === 'tulip') {
      ctx.fillStyle = f.petalColor;
      ctx.beginPath();
      ctx.moveTo(-10, -6);
      ctx.lineTo(-4, 0);
      ctx.lineTo(0, -9);
      ctx.lineTo(4, 0);
      ctx.lineTo(10, -6);
      ctx.bezierCurveTo(11, 8, 6, 11, 0, 11);
      ctx.bezierCurveTo(-6, 11, -11, 8, -10, -6);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = f.petalColor;
      const buds = [
        [-3.5, -11],
        [3.5, -9],
        [-3.2, -3],
        [3.2, -1],
        [0, -16],
      ];
      for (const [bx, by] of buds) {
        ctx.beginPath();
        ctx.ellipse(bx, by, 4.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (f.hasFace && f.bloom > 0.55) {
      const py = f.kind === 'tulip' ? 3 : 0.5;
      ctx.fillStyle = '#533E33';
      if (f.wilt > 0.35 || sunLevel < 0.38) {
        ctx.strokeStyle = '#533E33';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(-2.6, py, 1.8, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(2.6, py, 1.8, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-2.6, py - 0.5, 1.15, 0, Math.PI * 2);
        ctx.arc(2.6, py - 0.5, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(232, 128, 116, 0.52)';
      ctx.beginPath();
      ctx.arc(-4.2, py + 1.8, 1.4, 0, Math.PI * 2);
      ctx.arc(4.2, py + 1.8, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (f.pollenFlash > 0.05) {
      ctx.strokeStyle = `rgba(255, 224, 102, ${f.pollenFlash * 0.7})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 14 + (1 - f.pollenFlash) * 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawCritters(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  const isSoggy = state.puddleLevel > 0.38;

  for (const c of state.critters) {
    if (c.alpha <= 0.03) continue;
    const groundY = getMossY(c.x) + 4;

    ctx.save();
    ctx.globalAlpha = c.alpha * 0.24;
    ctx.fillStyle = '#384A3A';
    ctx.beginPath();
    ctx.ellipse(c.x, groundY + 1, 16 - c.hopHeight * 0.25, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = c.alpha;
    ctx.translate(c.x, groundY - c.hopHeight);
    ctx.scale(c.facing, 1);

    const breathing = Math.sin(state.time * 2.8 + c.id) * 0.03;
    ctx.scale(1 - breathing * 0.4, 1 + breathing);

    if (c.species === 'fox') {
      drawFox(ctx, c, isSoggy, state.sunLevel, state.time);
    } else {
      drawBunny(ctx, c, isSoggy, state.sunLevel);
    }

    ctx.restore();
  }
}

function drawCritterEyes(
  ctx: CanvasRenderingContext2D,
  c: Critter,
  color: string,
  leftX: number,
  rightX: number,
  y: number
): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  if (c.state === 'sleeping' || c.blinking) {
    ctx.beginPath();
    ctx.arc(leftX, y + 0.5, 2.1, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightX, y + 0.5, 2.1, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(leftX, y, 1.9, 0, Math.PI * 2);
    ctx.arc(rightX, y, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(leftX - 0.55, y - 0.6, 0.68, 0, Math.PI * 2);
    ctx.arc(rightX - 0.55, y - 0.6, 0.68, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFox(
  ctx: CanvasRenderingContext2D,
  c: Critter,
  isSoggy: boolean,
  sunLevel: number,
  time: number
): void {
  const coat = lerpColor('#D87B55', '#A9614B', (1 - sunLevel) * 0.28);
  const tailWag = Math.sin(time * 4 + c.id) * 0.14;

  // Fluffy tail
  ctx.save();
  ctx.translate(-12, -10);
  ctx.rotate(-0.4 + tailWag + (isSoggy ? 0.35 : 0));
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(-9, 0, 12, 6.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF5E6';
  ctx.beginPath();
  ctx.arc(-18, -1.5, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Paws
  ctx.fillStyle = '#5B3E31';
  ctx.beginPath();
  ctx.ellipse(-6, -2, 3.6, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(6, -2, 3.6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body + cream tummy
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(0, -13, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF5E6';
  ctx.beginPath();
  ctx.ellipse(3, -10, 7.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.save();
  ctx.translate(2, -26);
  if (c.state === 'sleeping') ctx.rotate(0.16);

  const earDroop = isSoggy ? 0.28 : 0;
  ctx.save();
  ctx.rotate(-0.2 - earDroop);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-12, -17);
  ctx.lineTo(-2, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4E382D';
  ctx.beginPath();
  ctx.moveTo(-11, -13);
  ctx.lineTo(-12, -17);
  ctx.lineTo(-8, -14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.rotate(0.2 + earDroop);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(2, -9);
  ctx.lineTo(10, -17);
  ctx.lineTo(10, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4E382D';
  ctx.beginPath();
  ctx.moveTo(7, -14);
  ctx.lineTo(10, -17);
  ctx.lineTo(10, -13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF5E6';
  ctx.beginPath();
  ctx.ellipse(2, 4, 11, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(233, 130, 118, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-4, 3, 2.8, 1.7, 0, 0, Math.PI * 2);
  ctx.ellipse(8.5, 3, 2.8, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  drawCritterEyes(ctx, c, '#4A3429', -2.5, 6.5, -1);

  ctx.fillStyle = '#4A3429';
  ctx.beginPath();
  ctx.arc(3.5, 2.8, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBunny(
  ctx: CanvasRenderingContext2D,
  c: Critter,
  isSoggy: boolean,
  sunLevel: number
): void {
  const fur = lerpColor('#FAF1E4', '#CFC8C8', (1 - sunLevel) * 0.25);

  // Cotton puff tail
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-13, -10, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Body + paws
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, -12, 13, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EFE3D3';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 3.8, 2.6, 0, 0, Math.PI * 2);
  ctx.ellipse(6, -2, 3.8, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.save();
  ctx.translate(2, -25);
  if (c.state === 'sleeping') ctx.rotate(0.14);

  const droop = isSoggy ? 0.65 : c.state === 'sleeping' ? 0.3 : 0;
  ctx.save();
  ctx.translate(-5, -8);
  ctx.rotate(-0.2 - droop);
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, -8, 4.2, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F2C1B8';
  ctx.beginPath();
  ctx.ellipse(0, -8, 2.1, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(4, -8);
  ctx.rotate(0.18 + droop);
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, -8, 4.2, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F2C1B8';
  ctx.beginPath();
  ctx.ellipse(0, -8, 2.1, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12.2, 10.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(238, 150, 146, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-3.8, 3, 2.8, 1.7, 0, 0, Math.PI * 2);
  ctx.ellipse(7.8, 3, 2.8, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  drawCritterEyes(ctx, c, '#4E3C32', -2, 6.5, -0.8);

  ctx.fillStyle = '#E69A98';
  ctx.beginPath();
  ctx.ellipse(3, 2.2, 2, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBees(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  for (const b of state.bees) {
    if (b.trail.length > 2) {
      ctx.save();
      ctx.strokeStyle = `rgba(98, 76, 56, ${0.32 * b.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 5]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      b.trail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = b.alpha;
    ctx.translate(b.x, b.y);
    ctx.scale(b.facing, 1);

    const flap = Math.sin(b.wingPhase) * 0.45;
    ctx.save();
    ctx.translate(-2, -7);
    ctx.rotate(-0.45 + flap);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.beginPath();
    ctx.ellipse(0, -4, 5.2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(3, -6);
    ctx.rotate(0.2 - flap);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(0, -3.5, 4.4, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#F7C948';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 7.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 7.6, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#4A372D';
    ctx.fillRect(-7.5, -9, 3.2, 18);
    ctx.fillRect(-1.8, -9, 3.2, 18);
    ctx.restore();

    ctx.fillStyle = '#4A372D';
    ctx.beginPath();
    ctx.arc(5.8, -1.2, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(232, 128, 112, 0.65)';
    ctx.beginPath();
    ctx.arc(4.8, 1.8, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawRainAndCloud(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  const { rainLevel, raindrops, cloudX, cloudPuffs } = state;

  if (rainLevel > 0.02) {
    ctx.save();
    ctx.strokeStyle = `rgba(116, 186, 228, ${0.86 * rainLevel})`;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const d of raindrops) {
      if (!d.active) continue;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 1.8, d.y + d.length);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (rainLevel > 0.03) {
    ctx.save();
    ctx.globalAlpha = rainLevel;
    ctx.translate(cloudX, 178 + lerp(-44, 0, rainLevel));

    ctx.fillStyle = 'rgba(130, 160, 184, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 58, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#D6E7F2';
    for (const p of cloudPuffs) {
      ctx.beginPath();
      ctx.arc(p.ox, p.oy + 4, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#F7FBFE';
    for (const p of cloudPuffs) {
      ctx.beginPath();
      ctx.arc(p.ox, p.oy, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#5B7083';
    ctx.beginPath();
    ctx.arc(-11, 2, 2.2, 0, Math.PI * 2);
    ctx.arc(11, 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(235, 168, 178, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-17, 6, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(17, 6, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5B7083';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 4.5, 4.2, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, state: TerrariumRenderState): void {
  for (const p of state.particles) {
    const a = clamp(p.life / p.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);

    if (p.kind === 'sparkle') {
      ctx.fillStyle = p.color;
      const r = p.size * (0.6 + Math.sin(a * Math.PI) * 0.6);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.fill();
    } else if (p.kind === 'pollen' || p.kind === 'splash') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'heart') {
      ctx.fillStyle = p.color;
      const s = p.size * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 2, -s * 0.4, -s * 1.4, -s * 2, 0, -s * 0.7);
      ctx.bezierCurveTo(s * 1.4, -s * 2, s * 2, -s * 0.4, 0, s);
      ctx.fill();
    } else if (p.kind === 'zzz') {
      ctx.fillStyle = p.color;
      ctx.font = `700 ${Math.round(p.size)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('z', -3, 3);
    }

    ctx.restore();
  }
}

'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Layers, Box, RotateCw, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface ColdRoomVisualizerProps {
  lengthMeters: number;
  widthMeters: number;
  heightMeters: number;
  doorType: string;
  doorQty: number;
  wallThicknessMm: number;
  operatingTemp: number;
}

/* ── helpers ─────────────────────────────────────────────────────────────── */
function project(
  x: number, y: number, z: number,
  ox: number, oy: number, s: number, rot: number,
) {
  const rx = x * Math.cos(rot) - y * Math.sin(rot);
  const ry = x * Math.sin(rot) + y * Math.cos(rot);
  const px = (rx - ry) * Math.cos(Math.PI / 6) * s;
  const py = (rx + ry) * Math.sin(Math.PI / 6) * s - z * s;
  return { x: ox + px, y: oy + py };
}

type Pt = { x: number; y: number };

function face(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  fill: string | CanvasGradient,
  stroke = '#0C2010',
  lw = 1.5,
  a = 1,
) {
  if (!pts.length) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.beginPath();
  pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  ctx.fillStyle = fill as string;
  ctx.fill();
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}

function seg(ctx: CanvasRenderingContext2D, a: Pt, b: Pt, color: string, lw: number, dash: number[] = [], alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.setLineDash(dash);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function arrow(ctx: CanvasRenderingContext2D, from: Pt, to: Pt, color: string) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const ux = dx / len, uy = dy / len, hw = 7;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - ux * hw - uy * hw * 0.5, to.y - uy * hw + ux * hw * 0.5);
  ctx.lineTo(to.x - ux * hw + uy * hw * 0.5, to.y - uy * hw - ux * hw * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ── main renderer ───────────────────────────────────────────────────────── */
function render3D(
  canvas: HTMLCanvasElement,
  L: number, Wd: number, Ht: number,
  wallMm: number, temp: number,
  grid: boolean, doorType: string,
  rot: number, zoom: number,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  /* ── background ────────────────────────────────────────────────────────── */
  const bgG = ctx.createLinearGradient(0, 0, W * 0.3, H);
  bgG.addColorStop(0, '#080E18');
  bgG.addColorStop(0.55, '#0D1A28');
  bgG.addColorStop(1, '#060E18');
  ctx.fillStyle = bgG;
  ctx.fillRect(0, 0, W, H);

  // subtle dot grid
  ctx.save();
  for (let gx = 20; gx < W; gx += 32) {
    for (let gy = 20; gy < H; gy += 32) {
      ctx.globalAlpha = 0.055;
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(gx, gy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  /* ── scale & origin ────────────────────────────────────────────────────── */
  const cosA = Math.cos(Math.PI / 6), sinA = Math.sin(Math.PI / 6);
  // horizontal projected span of the room
  const hSpan = (L + Wd) * cosA;
  const vSpan = (L + Wd) * sinA + Ht;
  const annPad = 1.4; // extra world-units for dimension annotations
  const totalH = hSpan + annPad;
  const totalV = vSpan + annPad;

  const sx = (W * 0.82) / Math.max(totalH, 0.1);
  const sy = (H * 0.80) / Math.max(totalV, 0.1);
  const s  = Math.min(sx, sy) * zoom;

  // position origin so room is well centred
  const isoW = hSpan * s;
  const isoH = vSpan * s;
  const ox = (W - isoW) / 2 + Wd * cosA * s;
  const oy = (H - isoH) / 2 + Ht * s + 10;

  const p = (x: number, y: number, z: number) => project(x, y, z, ox, oy, s, rot);

  /* ── colour theme ──────────────────────────────────────────────────────── */
  const freezer = temp < 0;
  // PIR panel colours — light source top-left
  const cTop    = freezer ? '#C6DFF0' : '#BBDBC9';   // ceiling (brightest)
  const cLeft   = freezer ? '#6FABCF' : '#6BAF8B';   // back-left (medium)
  const cRight  = freezer ? '#93CBDF' : '#87C89F';   // front/near (medium-bright)
  const cFloor  = '#252C3A';
  const cEdge   = freezer ? '#082038' : '#072015';
  const joint   = 'rgba(255,255,255,0.22)';
  const camlock = freezer ? '#0A2D48' : '#0A2D18';

  /* ── ground shadow ─────────────────────────────────────────────────────── */
  const gc = p(L / 2, Wd / 2, 0);
  ctx.save();
  ctx.translate(gc.x, gc.y + s * 0.15);
  ctx.scale(1, 0.22);
  const shG = ctx.createRadialGradient(0, 0, 0, 0, 0, s * (L + Wd) * 0.75);
  shG.addColorStop(0, 'rgba(0,0,0,0.65)');
  shG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.ellipse(0, 0, s * (L + Wd) * 0.75, s * (L + Wd) * 0.75, 0, 0, Math.PI * 2);
  ctx.fillStyle = shG;
  ctx.fill();
  ctx.restore();

  /* ── floor ─────────────────────────────────────────────────────────────── */
  const flG = ctx.createLinearGradient(p(0,0,0).x, p(0,0,0).y, p(L,Wd,0).x, p(L,Wd,0).y);
  flG.addColorStop(0, '#303848');
  flG.addColorStop(1, '#1C2333');
  face(ctx, [p(0,0,0), p(L,0,0), p(L,Wd,0), p(0,Wd,0)], flG, '#374151', 1);

  // tile grid on floor
  if (grid) {
    const ts = 0.8;
    ctx.save(); ctx.globalAlpha = 0.15;
    for (let fx = ts; fx < L; fx += ts) seg(ctx, p(fx,0,0), p(fx,Wd,0), '#60A5FA', 0.8);
    for (let fy = ts; fy < Wd; fy += ts) seg(ctx, p(0,fy,0), p(L,fy,0), '#60A5FA', 0.8);
    ctx.restore();
  }

  /* ── back-left wall (x=0) ──────────────────────────────────────────────── */
  const blG = ctx.createLinearGradient(p(0,0,Ht).x, p(0,0,Ht).y, p(0,Wd,0).x, p(0,Wd,0).y);
  blG.addColorStop(0, cLeft);
  blG.addColorStop(1, freezer ? '#4888AF' : '#47886A');
  face(ctx, [p(0,0,0), p(0,Wd,0), p(0,Wd,Ht), p(0,0,Ht)], blG, cEdge, 1.5);

  if (grid) {
    const pw = 1.15;
    for (let py = pw; py < Wd; py += pw) seg(ctx, p(0,py,0), p(0,py,Ht), joint, 1.5);
    for (let pz = 1.2; pz < Ht; pz += 1.2) seg(ctx, p(0,0,pz), p(0,Wd,pz), joint, 0.7, [3,3]);
    // cam-locks
    for (let py = pw; py < Wd; py += pw) {
      for (const pz of [0.55, Ht - 0.45]) {
        const dp = p(0, py, pz);
        ctx.save(); ctx.fillStyle = camlock;
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 3.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }

  /* ── back-right wall (y=0) ─────────────────────────────────────────────── */
  const brG = ctx.createLinearGradient(p(0,0,Ht).x, p(0,0,Ht).y, p(L,0,0).x, p(L,0,0).y);
  brG.addColorStop(0, cLeft);
  brG.addColorStop(1, freezer ? '#4888AF' : '#47886A');
  face(ctx, [p(0,0,0), p(L,0,0), p(L,0,Ht), p(0,0,Ht)], brG, cEdge, 1.5);

  if (grid) {
    const pw = 1.15;
    for (let px = pw; px < L; px += pw) seg(ctx, p(px,0,0), p(px,0,Ht), joint, 1.5);
    for (let pz = 1.2; pz < Ht; pz += 1.2) seg(ctx, p(0,0,pz), p(L,0,pz), joint, 0.7, [3,3]);
    for (let px = pw; px < L; px += pw) {
      for (const pz of [0.55, Ht - 0.45]) {
        const dp = p(px, 0, pz);
        ctx.save(); ctx.fillStyle = camlock;
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 3.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }

  /* ── door params ───────────────────────────────────────────────────────── */
  const dW = Math.min(0.95, L * 0.28);
  const dH = Math.min(2.1, Ht * 0.88);
  const dX = (L - dW) / 2;

  /* ── front face (x=L) ──────────────────────────────────────────────────── */
  const ffG = ctx.createLinearGradient(p(L,0,Ht).x, p(L,0,Ht).y, p(L,Wd,0).x, p(L,Wd,0).y);
  ffG.addColorStop(0, freezer ? '#A4CDE4' : '#A4C9B2');
  ffG.addColorStop(1, cRight);
  face(ctx, [p(L,Wd,0), p(L,0,0), p(L,0,Ht), p(L,Wd,Ht)], ffG, cEdge, 2);
  if (grid) {
    const pw = 1.15;
    for (let py = pw; py < Wd; py += pw) seg(ctx, p(L,py,0), p(L,py,Ht), joint, 1.5);
    for (let pz = 1.2; pz < Ht; pz += 1.2) seg(ctx, p(L,0,pz), p(L,Wd,pz), joint, 0.6, [3,3]);
  }
  // specular strip
  face(ctx, [p(L,0,Ht*0.7), p(L,Wd*0.35,Ht*0.7), p(L,Wd*0.35,Ht), p(L,0,Ht)], 'rgba(255,255,255,0.10)', 'transparent', 0);

  /* ── near-Y wall (y=Wd) ────────────────────────────────────────────────── */
  const nyG = ctx.createLinearGradient(p(0,Wd,Ht).x, p(0,Wd,Ht).y, p(L,Wd,0).x, p(L,Wd,0).y);
  nyG.addColorStop(0, freezer ? '#AACFE6' : '#AACEBB');
  nyG.addColorStop(1, cRight);
  face(ctx, [p(0,Wd,0), p(L,Wd,0), p(L,Wd,Ht), p(0,Wd,Ht)], nyG, cEdge, 2);

  if (grid) {
    const pw = 1.15;
    for (let px = pw; px < L; px += pw) seg(ctx, p(px,Wd,0), p(px,Wd,Ht), joint, 1.5);
    for (let pz = 1.2; pz < Ht; pz += 1.2) seg(ctx, p(0,Wd,pz), p(L,Wd,pz), joint, 0.6, [3,3]);
    for (let px = pw; px < L; px += pw) {
      for (const pz of [0.55, Ht - 0.45]) {
        const dp = p(px, Wd, pz);
        ctx.save(); ctx.fillStyle = camlock;
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 3.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }

  /* ── DOOR on near-Y wall ────────────────────────────────────────────────── */
  const fr = 0.06; // frame rail thickness

  // Door outer frame
  face(ctx, [p(dX-fr,Wd,0-fr*0.3), p(dX+dW+fr,Wd,0-fr*0.3), p(dX+dW+fr,Wd,dH+fr), p(dX-fr,Wd,dH+fr)], '#7C97A8', '#455A64', 1.5);

  // Door panel (main)
  const doorG = ctx.createLinearGradient(p(dX,Wd,dH).x, p(dX,Wd,dH).y, p(dX+dW,Wd,0).x, p(dX+dW,Wd,0).y);
  doorG.addColorStop(0, '#E8EFF5');
  doorG.addColorStop(0.5, '#F2F7FC');
  doorG.addColorStop(1, '#D8E5EE');
  face(ctx, [p(dX,Wd,0), p(dX+dW,Wd,0), p(dX+dW,Wd,dH), p(dX,Wd,dH)], doorG, '#546E7A', 2);

  // Inset panel groove
  const gi = 0.07;
  face(ctx, [
    p(dX+gi,Wd,gi), p(dX+dW-gi,Wd,gi), p(dX+dW-gi,Wd,dH-gi), p(dX+gi,Wd,dH-gi),
  ], '#DCE8F0', '#546E7A', 1, 1);

  // Door frame rails
  const railH = 0.08;
  face(ctx, [p(dX,Wd,0), p(dX+dW,Wd,0), p(dX+dW,Wd,railH), p(dX,Wd,railH)], '#90A4AE', '#546E7A', 1);
  face(ctx, [p(dX,Wd,dH-railH), p(dX+dW,Wd,dH-railH), p(dX+dW,Wd,dH), p(dX,Wd,dH)], '#90A4AE', '#546E7A', 1);

  // Handle bar (stainless steel bar)
  const hx = dX + dW * 0.13;
  const hZ1 = dH * 0.40, hZ2 = dH * 0.60;
  face(ctx, [p(hx-0.045,Wd,hZ1), p(hx+0.045,Wd,hZ1), p(hx+0.045,Wd,hZ2), p(hx-0.045,Wd,hZ2)], '#9DB8C5', '#546E7A', 1.5);
  seg(ctx, p(hx,Wd,hZ1+0.04), p(hx,Wd,hZ2-0.04), 'rgba(255,255,255,0.65)', 1.5);

  // Gasket red seal
  const gk = 0.025;
  seg(ctx, p(dX+gk,Wd,gk), p(dX+gk,Wd,dH-gk), '#E53935', 2);
  seg(ctx, p(dX+gk,Wd,dH-gk), p(dX+dW-gk,Wd,dH-gk), '#E53935', 2);
  seg(ctx, p(dX+dW-gk,Wd,dH-gk), p(dX+dW-gk,Wd,gk), '#E53935', 2);
  seg(ctx, p(dX+dW-gk,Wd,gk), p(dX+gk,Wd,gk), '#E53935', 2);

  // Door label
  const dlC = p(dX + dW / 2, Wd, dH * 0.22);
  ctx.save();
  ctx.font = `600 ${Math.max(8, s * 0.27)}px Inter,sans-serif`;
  ctx.fillStyle = '#37474F'; ctx.textAlign = 'center';
  ctx.fillText(doorType.replace(' Door', ''), dlC.x, dlC.y);
  ctx.restore();

  /* ── ceiling ────────────────────────────────────────────────────────────── */
  const ceilG = ctx.createLinearGradient(p(0,0,Ht).x, p(0,0,Ht).y, p(L,Wd,Ht).x, p(L,Wd,Ht).y);
  ceilG.addColorStop(0, cTop);
  ceilG.addColorStop(1, freezer ? '#9CCCE6' : '#9CCDB2');
  face(ctx, [p(0,0,Ht), p(L,0,Ht), p(L,Wd,Ht), p(0,Wd,Ht)], ceilG, cEdge, 1.5);

  if (grid) {
    const pw = 1.15;
    for (let cx = pw; cx < L; cx += pw) seg(ctx, p(cx,0,Ht), p(cx,Wd,Ht), joint, 1.2);
    for (let cy = pw; cy < Wd; cy += pw) seg(ctx, p(0,cy,Ht), p(L,cy,Ht), joint, 0.8);
  }
  // specular sheen on ceiling
  face(ctx, [p(0,0,Ht), p(L*0.45,0,Ht), p(L*0.45,Wd*0.45,Ht), p(0,Wd*0.45,Ht)], 'rgba(255,255,255,0.13)', 'transparent', 0);

  /* ── evaporator coil ─────────────────────────────────────────────────────── */
  const evW = Math.min(L * 0.55, 2.0);
  const evD = Math.min(Wd * 0.24, 0.60);
  const evH = 0.30;
  const evX = (L - evW) / 2;
  const evY = Wd * 0.08;

  // Evap housing top face
  const evTopG = ctx.createLinearGradient(p(evX,evY,Ht).x, p(evX,evY,Ht).y, p(evX+evW,evY+evD,Ht).x, p(evX+evW,evY+evD,Ht).y);
  evTopG.addColorStop(0, '#38BDF8');
  evTopG.addColorStop(1, '#0EA5E9');
  face(ctx, [p(evX,evY,Ht), p(evX+evW,evY,Ht), p(evX+evW,evY+evD,Ht), p(evX,evY+evD,Ht)], evTopG, '#0369A1', 1.5);

  // Evap front face (fin grill)
  const evFrontG = ctx.createLinearGradient(p(evX,evY,Ht-evH).x, p(evX,evY,Ht-evH).y, p(evX,evY,Ht).x, p(evX,evY,Ht).y);
  evFrontG.addColorStop(0, '#0369A1');
  evFrontG.addColorStop(1, '#38BDF8');
  face(ctx, [p(evX,evY,Ht-evH), p(evX+evW,evY,Ht-evH), p(evX+evW,evY,Ht), p(evX,evY,Ht)], evFrontG, '#075985', 1.5);

  // Fin lines on front
  const fins = Math.floor(evW * 10);
  for (let i = 1; i < fins; i++) {
    const fx = evX + (evW / fins) * i;
    seg(ctx, p(fx,evY,Ht-evH), p(fx,evY,Ht), 'rgba(255,255,255,0.3)', 0.8);
  }
  // Fin lines on top
  for (let i = 1; i < fins; i++) {
    const fx = evX + (evW / fins) * i;
    seg(ctx, p(fx,evY,Ht), p(fx,evY+evD,Ht), 'rgba(255,255,255,0.22)', 0.8);
  }

  // Fan circles on top
  const fanCt = Math.max(1, Math.floor(evW / 0.5));
  for (let fi = 0; fi < fanCt; fi++) {
    const fc = p(evX + (fi + 0.5) * (evW / fanCt), evY + evD * 0.5, Ht);
    const r = Math.max(5, s * 0.11);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(fc.x, fc.y, r, 0, Math.PI * 2); ctx.stroke();
    // fan blades
    for (let b = 0; b < 5; b++) {
      const angle = (b / 5) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fc.x + Math.cos(angle) * r * 0.2, fc.y + Math.sin(angle) * r * 0.2);
      ctx.lineTo(fc.x + Math.cos(angle) * r * 0.85, fc.y + Math.sin(angle) * r * 0.5);
      ctx.stroke();
    }
    // hub
    ctx.fillStyle = '#0284C7';
    ctx.beginPath(); ctx.arc(fc.x, fc.y, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Evap label
  const eL = p(evX + evW / 2, evY, Ht - evH * 0.5);
  ctx.save();
  ctx.font = `bold ${Math.max(7, s * 0.28)}px Inter,sans-serif`;
  ctx.fillStyle = '#FFF'; ctx.textAlign = 'center';
  ctx.fillText('EVAPORATOR', eL.x, eL.y);
  ctx.restore();

  // Refrigerant pipe (suction line) down wall
  const pX = evX + evW + 0.12;
  const pY = evY + evD * 0.3;
  for (let pz = 0.18; pz < Ht - evH; pz += 0.14) {
    seg(ctx, p(pX-0.05,pY,pz+0.07), p(pX+0.05,pY,pz+0.07), '#64748B', 0.9, [], 0.7);
  }
  seg(ctx, p(pX,pY,Ht-evH), p(pX,pY,0.18), '#94A3B8', 2.5, [], 0.85);

  /* ── cold mist / fog effect at floor level ────────────────────────────── */
  if (!freezer || true) { // always show subtle mist
    const mistH = Ht * 0.18;
    const mistG = ctx.createLinearGradient(p(0,0,0).x, p(0,0,0).y, p(L/2,Wd/2,mistH).x, p(L/2,Wd/2,mistH).y);
    mistG.addColorStop(0, freezer ? 'rgba(120,180,220,0.14)' : 'rgba(180,220,200,0.08)');
    mistG.addColorStop(1, 'rgba(255,255,255,0)');
    face(ctx, [p(0,0,0), p(L,0,0), p(L,Wd,0), p(0,Wd,0)], mistG, 'transparent', 0, 1);
    face(ctx, [p(0,0,0), p(L,0,0), p(L,0,mistH), p(0,0,mistH)], 'rgba(180,220,240,0.06)', 'transparent', 0);
    face(ctx, [p(0,0,0), p(0,Wd,0), p(0,Wd,mistH), p(0,0,mistH)], 'rgba(180,220,240,0.06)', 'transparent', 0);
  }

  /* ── vertical edge highlights ────────────────────────────────────────── */
  ctx.save(); ctx.globalAlpha = 0.6;
  seg(ctx, p(0,0,0), p(0,0,Ht), '#FFFFFF', 1.5);
  seg(ctx, p(L,0,0), p(L,0,Ht), '#FFFFFF', 1.5);
  seg(ctx, p(0,Wd,0), p(0,Wd,Ht), '#FFFFFF', 1.5);
  seg(ctx, p(L,Wd,0), p(L,Wd,Ht), '#FFFFFF', 2.5);
  // top edges
  seg(ctx, p(0,0,Ht), p(L,0,Ht), '#FFFFFF', 1.2);
  seg(ctx, p(0,0,Ht), p(0,Wd,Ht), '#FFFFFF', 1.2);
  seg(ctx, p(L,0,Ht), p(L,Wd,Ht), '#FFFFFF', 1.2);
  seg(ctx, p(0,Wd,Ht), p(L,Wd,Ht), '#FFFFFF', 2.0);
  ctx.restore();

  /* ── dimension arrows ───────────────────────────────────────────────────── */
  const af = `bold ${Math.max(9, s * 0.29)}px Inter,sans-serif`;
  const off = 0.45;

  // Length (L) along Y=-off edge
  const lA = p(0,-off,0), lB = p(L,-off,0);
  seg(ctx, lA, lB, '#94A3B8', 1, [4,4]);
  seg(ctx, p(0,0,0), p(0,-off,0), '#475569', 0.8, [3,3]);
  seg(ctx, p(L,0,0), p(L,-off,0), '#475569', 0.8, [3,3]);
  arrow(ctx, lB, lA, '#60A5FA'); arrow(ctx, lA, lB, '#60A5FA');
  const lM = p(L/2, -off - 0.3, 0);
  ctx.save(); ctx.font = af; ctx.fillStyle = '#60A5FA'; ctx.textAlign = 'center';
  ctx.fillText(`${L.toFixed(2)} m`, lM.x, lM.y); ctx.restore();

  // Width (Wd) along X=-off edge
  const wA = p(-off,0,0), wB = p(-off,Wd,0);
  seg(ctx, wA, wB, '#94A3B8', 1, [4,4]);
  seg(ctx, p(0,0,0), p(-off,0,0), '#475569', 0.8, [3,3]);
  seg(ctx, p(0,Wd,0), p(-off,Wd,0), '#475569', 0.8, [3,3]);
  arrow(ctx, wB, wA, '#34D399'); arrow(ctx, wA, wB, '#34D399');
  const wM = p(-off - 0.42, Wd/2, 0);
  ctx.save(); ctx.font = af; ctx.fillStyle = '#34D399'; ctx.textAlign = 'center';
  ctx.fillText(`${Wd.toFixed(2)} m`, wM.x, wM.y); ctx.restore();

  // Height (Ht) on right edge X=L+off
  const hA = p(L+off,0,0), hB = p(L+off,0,Ht);
  seg(ctx, hA, hB, '#94A3B8', 1, [4,4]);
  seg(ctx, p(L,0,0), p(L+off,0,0), '#475569', 0.8, [3,3]);
  seg(ctx, p(L,0,Ht), p(L+off,0,Ht), '#475569', 0.8, [3,3]);
  arrow(ctx, hB, hA, '#F472B6'); arrow(ctx, hA, hB, '#F472B6');
  const hM = p(L+off+0.48, 0, Ht/2);
  ctx.save(); ctx.font = af; ctx.fillStyle = '#F472B6'; ctx.textAlign = 'left';
  ctx.fillText(`${Ht.toFixed(2)} m`, hM.x, hM.y); ctx.restore();

  /* ── bottom status strip ────────────────────────────────────────────────── */
  const info = `PIR ${wallMm}mm  ·  ${temp}°C  ·  Vol: ${(L*Wd*Ht).toFixed(1)} m³  ·  ${freezer ? 'Freezer Room' : 'Chiller Room'}`;
  ctx.save();
  ctx.font = `600 ${Math.max(9, s * 0.27)}px Inter,sans-serif`;
  const tw = ctx.measureText(info).width;
  const bx = W/2 - tw/2 - 12, by = H - 20;
  ctx.fillStyle = 'rgba(10,15,26,0.82)';
  ctx.beginPath();
  (ctx as CanvasRenderingContext2D & { roundRect: (...a: unknown[]) => void }).roundRect(bx, by - 14, tw + 24, 22, 7);
  ctx.fill();
  ctx.fillStyle = '#CBD5E1'; ctx.textAlign = 'center';
  ctx.fillText(info, W/2, by); ctx.restore();
}

/* ── Component ───────────────────────────────────────────────────────────── */
export default function ColdRoomVisualizer({
  lengthMeters, widthMeters, heightMeters,
  doorType, doorQty, wallThicknessMm, operatingTemp,
}: ColdRoomVisualizerProps) {
  const canvasRef2D = useRef<HTMLCanvasElement | null>(null);
  const canvasRef3D = useRef<HTMLCanvasElement | null>(null);
  const [viewMode, setViewMode]   = useState<'2D' | '3D'>('3D');
  const [showGrid, setShowGrid]   = useState(true);
  const [rot, setRot]             = useState(0);
  const [zoom, setZoom]           = useState(1.0);
  const [dragging, setDragging]   = useState(false);
  const lastX  = useRef(0);
  const rotRef = useRef(0);

  const vol = (lengthMeters * widthMeters * heightMeters).toFixed(1);

  /* 2D canvas */
  useEffect(() => {
    if (viewMode !== '2D' || !canvasRef2D.current) return;
    const canvas = canvasRef2D.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cW = canvas.width, cH = canvas.height;
    ctx.clearRect(0, 0, cW, cH);
    ctx.fillStyle = '#FAFAFA'; ctx.fillRect(0, 0, cW, cH);
    const pad = 60;
    const sc = Math.min((cW - pad*2)/Math.max(0.5,lengthMeters), (cH-pad*2)/Math.max(0.5,widthMeters), 70);
    const rW = lengthMeters*sc, rH = widthMeters*sc;
    const sx = (cW-rW)/2, sy = (cH-rH)/2;
    const wt = Math.max(6, (wallThicknessMm/1000)*sc*1.5);
    ctx.fillStyle='#E2E8F0'; ctx.fillRect(sx-wt,sy-wt,rW+wt*2,rH+wt*2);
    ctx.fillStyle='#FFFFFF'; ctx.fillRect(sx,sy,rW,rH);
    ctx.strokeStyle='#1E293B'; ctx.lineWidth=2;
    ctx.strokeRect(sx,sy,rW,rH); ctx.strokeRect(sx-wt,sy-wt,rW+wt*2,rH+wt*2);
    if (showGrid) {
      ctx.strokeStyle='rgba(100,116,139,0.3)'; ctx.lineWidth=1; ctx.setLineDash([4,4]);
      const pw=1.15*sc;
      for (let px=sx+pw;px<sx+rW;px+=pw){ctx.beginPath();ctx.moveTo(px,sy);ctx.lineTo(px,sy+rH);ctx.stroke();}
      ctx.setLineDash([]);
    }
    const dw=1.0*sc, dsx=sx+(rW-dw)/2, dsy=sy+rH;
    ctx.fillStyle='#FFFFFF'; ctx.fillRect(dsx,dsy-wt,dw,wt*2);
    ctx.strokeStyle='#DC2626'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(dsx,dsy); ctx.lineTo(dsx,dsy+dw); ctx.stroke();
    const ew=Math.min(rW*0.4,1.4*sc), eh=0.4*sc, ex=sx+(rW-ew)/2, ey=sy+8;
    ctx.fillStyle='#0284C7'; ctx.fillRect(ex,ey,ew,eh);
    ctx.fillStyle='#FFFFFF'; ctx.font='bold 10px Inter,sans-serif'; ctx.textAlign='center';
    ctx.fillText('EVAPORATOR',ex+ew/2,ey+eh/2+3);
    ctx.fillStyle='#0F172A'; ctx.font='bold 11px Inter,sans-serif';
    ctx.fillText(`${lengthMeters.toFixed(2)}m`,sx+rW/2,sy-wt-10);
  }, [lengthMeters, widthMeters, wallThicknessMm, viewMode, showGrid]);

  /* 3D canvas */
  const draw3D = useCallback(() => {
    if (!canvasRef3D.current) return;
    render3D(canvasRef3D.current, lengthMeters, widthMeters, heightMeters,
             wallThicknessMm, operatingTemp, showGrid, doorType, rot, zoom);
  }, [lengthMeters, widthMeters, heightMeters, wallThicknessMm, operatingTemp, showGrid, doorType, rot, zoom]);

  useEffect(() => { if (viewMode === '3D') draw3D(); }, [viewMode, draw3D]);

  /* drag-to-rotate (Mouse & Touch) */
  const onDown = (e: React.MouseEvent) => {
    if (viewMode !== '3D') return;
    setDragging(true); lastX.current = e.clientX; rotRef.current = rot;
  };
  const onMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    setRot(rotRef.current + (e.clientX - lastX.current) * 0.004);
  };
  const onUp = () => setDragging(false);

  const onTouchStart = (e: React.TouchEvent) => {
    if (viewMode !== '3D' || e.touches.length === 0) return;
    setDragging(true); lastX.current = e.touches[0].clientX; rotRef.current = rot;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!dragging || e.touches.length === 0) return;
    setRot(rotRef.current + (e.touches[0].clientX - lastX.current) * 0.005);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-3 sm:p-5 shadow-xs flex flex-col gap-4">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#1E293B] flex items-center gap-2">
            <Box className="h-5 w-5 text-[#145E36]" />
            CAD 2D &amp; 3D Spatial Layout Visualizer
          </h3>
          <p className="text-[11px] sm:text-[12px] text-[#64748B] mt-0.5">
            Interactive layout • {lengthMeters}m × {widthMeters}m × {heightMeters}m ({vol} m³)
            {viewMode === '3D' && <span className="ml-2 font-semibold text-[#145E36]">· Drag / swipe to rotate</span>}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* 2D / 3D toggle */}
          <div className="flex bg-[#F1F5F9] p-1 rounded-xl border border-[#E2E8F0]">
            {(['2D','3D'] as const).map(m => (
              <button key={m}
                onClick={() => setViewMode(m)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition ${
                  viewMode === m ? 'bg-white text-[#145E36] shadow-xs' : 'text-[#64748B] hover:text-[#1E293B]'
                }`}
              >
                {m === '2D' ? '2D Floor Plan' : '3D ISO View'}
              </button>
            ))}
          </div>

          {viewMode === '3D' && (
            <>
              <button onClick={() => setRot(r => r - Math.PI/8)}
                className="p-2 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:border-[#145E36] hover:text-[#145E36] transition" title="Rotate Left">
                <RotateCcw className="h-4 w-4" />
              </button>
              <button onClick={() => setRot(r => r + Math.PI/8)}
                className="p-2 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:border-[#145E36] hover:text-[#145E36] transition" title="Rotate Right">
                <RotateCw className="h-4 w-4" />
              </button>
              <button onClick={() => setZoom(z => Math.min(z + 0.15, 2.2))}
                className="p-2 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:border-[#145E36] hover:text-[#145E36] transition" title="Zoom In">
                <ZoomIn className="h-4 w-4" />
              </button>
              <button onClick={() => setZoom(z => Math.max(z - 0.15, 0.45))}
                className="p-2 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:border-[#145E36] hover:text-[#145E36] transition" title="Zoom Out">
                <ZoomOut className="h-4 w-4" />
              </button>
            </>
          )}

          <button onClick={() => setShowGrid(g => !g)}
            className={`p-2 rounded-xl border transition ${
              showGrid ? 'border-[#145E36] bg-[#145E36]/5 text-[#145E36]' : 'border-[#E2E8F0] text-[#64748B]'
            }`} title="Toggle PIR Panel Grid">
            <Layers className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* canvas area */}
      <div
        className={`relative w-full h-[300px] sm:h-[380px] md:h-[460px] rounded-xl border border-[#1E293B]/10 overflow-hidden select-none touch-none ${
          viewMode === '3D' ? 'bg-[#080E18] cursor-grab active:cursor-grabbing' : 'bg-[#FAFAFA]'
        }`}
        onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onUp}
      >
        <canvas ref={canvasRef2D} width={860} height={460}
          className={`w-full h-full object-contain transition-opacity duration-300 ${
            viewMode === '2D' ? 'opacity-100' : 'opacity-0 pointer-events-none absolute inset-0'
          }`}
        />
        <canvas ref={canvasRef3D} width={860} height={460}
          className={`w-full h-full object-contain transition-opacity duration-300 ${
            viewMode === '3D' ? 'opacity-100' : 'opacity-0 pointer-events-none absolute inset-0'
          }`}
        />

        {/* legend */}
        <div className={`absolute bottom-3 left-3 backdrop-blur-sm border px-3 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-3 ${
          viewMode === '3D' ? 'bg-black/30 border-white/10 text-white/70' : 'bg-white/90 border-[#E2E8F0] text-[#475569]'
        }`}>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: operatingTemp < 0 ? '#6FABCF' : '#6BAF8B' }} />
            Wall Panels
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0EA5E9]" /> Evaporator
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#E53935]" /> {doorType}
          </span>
        </div>

        {/* 3D badge */}
        {viewMode === '3D' && (
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm border border-white/10 px-2.5 py-1 rounded-lg text-[10px] font-mono text-[#60A5FA] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />
            ISO 3D  ·  PIR {wallThicknessMm}mm  ·  {operatingTemp}°C
          </div>
        )}
      </div>
    </div>
  );
}

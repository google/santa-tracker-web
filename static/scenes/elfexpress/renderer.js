/**
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import '../../src/magic.js';
import { _msg } from '../../src/magic.js';
import {
  ELVES, PROPS, PRESENTS, TOY_ICONS, ENDING, TUNE, SLEIGHS, SNOW, SNOW_BIG_FLAKES_FROM_WAVE, SNOW_MAX_GIFT_COVER,
  GUST, CATS, CAT_UPPER,
  W, H, FLOOR_H, BUILD_X0, BUILD_X1, GROUND_Y, TAP_SPLIT, TEETER_X,
  DROP_X0, DROP_X1, CHUTE_BX, CHUTE_BW, CHUTE_BH, MACH_CX, MACH_W, MACH_H,
  MACH_L, MACH_R, BIN_X, BIN_Y, SLEIGH_X, SLEIGH_Y, DEER_X, GEAR,
  ELF_H, ELF_SCALE, GIFT_R, BOX_X, BOX_Y, BOX_W, BOX_H, PAD_TOP, PAD_BOT, PAD_SIDE,
  feetY, beltY, chuteY, carryY, STARS_BG, HILLS_BG,
  PXS, CWS, CHS, GYS, PXC, SPR_SLEIGH, SPR_DEER_A, SPR_DEER_B,
  CITY_FAR, CITY, MOON_X, MOON_Y, MOON_R, takeoffPath, TUT, SNOWBALL_TUT_BOX, tutHole,
  msgSleighCounter, SNOWMAN_ART, SNOWMAN_ARM_ART, ELF_HAT_ART, SNOWBALL_PLAIN_ART,
} from './constants.js';
import { snowmanHeight, snowmanArms, SNOWMAN_BOX, SNOWMAN_ARM_BOX, snowState, snowRollEnd } from './snowman.js';

export const cv = document.getElementById('game');
cv.setAttribute('aria-label', _msg`scene_elfexpress`);
export const cx = cv.getContext('2d');

for (const k in PROPS) {
  const p = PROPS[k];
  p.img = new Image();
  p.img.src = p.file;
}

export const ELF_IMG = ELVES.map(d => {
  const f = new Image();
  f.src = d.front.src;
  const s = new Image();
  s.src = d.side.src;
  return { front: f, side: s };
});

// Snowman the elf turns into while slowed by a snowball, with the hat band and scarf in that elf's color
export const SNOWMAN_IMG = SNOWMAN_ART.map(a => {
  const f = new Image();
  f.src = a.front;
  const s = new Image();
  s.src = a.side;
  return { front: f, side: s };
});
// Each elf's own hat (worn by its snowman) and the plain white snowball (as it lands and becomes snow)
const loadImg = (src) => { const im = new Image(); im.src = src; return im; };
export const HAT_IMG = ELF_HAT_ART.map(a => ({ front: loadImg(a.front.src), side: loadImg(a.side.src) }));
export const HAT_TRIM_IMG = ELF_HAT_ART.map(a => ({ front: loadImg(a.front.trim), side: loadImg(a.side.trim) }));
export const SNOWBALL_PLAIN_IMG = loadImg(SNOWBALL_PLAIN_ART);
export const SNOWMAN_ARM_IMG = new Image();
SNOWMAN_ARM_IMG.src = SNOWMAN_ARM_ART;

export const PRESENT_IMG = PRESENTS.map(src => {
  const im = new Image();
  im.src = src;
  return im;
});

export const ICON_IMG = TOY_ICONS.map(pair => pair.map(spec => {
  const im = new Image();
  im.src = spec.src;
  return im;
}));

const BG = new Image();
let bgReady = false;
BG.onload = () => { bgReady = true; };
BG.src = 'img/workshop-bg.svg';

let scale = 1, offsetX = 0, offsetY = 0;
let lastFitW = 0, lastFitH = 0;
export let viewX0 = 0, viewY0 = 0, viewX1 = W, viewY1 = H;

const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
export let reduceMotion = mqReduce.matches;
if (mqReduce.addEventListener) {
  mqReduce.addEventListener('change', e => { reduceMotion = e.matches; });
}

export function fit() {
  const stg = document.getElementById('stage');
  const vw = (stg && stg.clientWidth) || window.innerWidth || W;
  const vh = (stg && stg.clientHeight) || window.innerHeight || H;
  lastFitW = vw;
  lastFitH = vh;
  const availW = Math.max(120, vw - PAD_SIDE * 2);
  const availH = Math.max(120, vh - PAD_TOP - PAD_BOT);
  scale = Math.min(availW / BOX_W, availH / BOX_H);
  offsetX = Math.round((vw - BOX_W * scale) / 2 - BOX_X * scale);
  offsetY = Math.round(PAD_TOP + (availH - BOX_H * scale) / 2 - BOX_Y * scale);
  viewX0 = -offsetX / scale;
  viewY0 = -offsetY / scale;
  viewX1 = (vw - offsetX) / scale;
  viewY1 = (vh - offsetY) / scale;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
  cv.style.width = vw + 'px';
  cv.style.height = vh + 'px';
  cx.setTransform(scale * dpr, 0, 0, scale * dpr, offsetX * dpr, offsetY * dpr);
  const dir = document.documentElement.dir || document.dir || 'inherit';
  if (cx.direction !== dir) cx.direction = dir;
  const skipBtn = document.getElementById('btnSkipTut');
  if (skipBtn) {
    skipBtn.style.left = Math.round(offsetX + (BUILD_X1 - 12) * scale) + 'px';
    skipBtn.style.top = Math.round(offsetY + 68 * scale) + 'px';
  }
}

export function toGame(ev) {
  const stg = document.getElementById('stage');
  if (stg && stg.clientWidth > 0 && stg.clientHeight > 0 && (stg.clientWidth !== lastFitW || stg.clientHeight !== lastFitH)) {
    fit();
  }
  const r = cv.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left - offsetX) / scale,
    y: (ev.clientY - r.top - offsetY) / scale,
  };
}

const GRAD = {};
const grad = (k, make) => (GRAD[k] || (GRAD[k] = make()));

const has = (S, k) => S.tutGear || S.sleighsDone >= GEAR[k];
const gustFront = S => -160 + (W + 320) * Math.min(1, (GUST.dur - S.gustT) / GUST.front);

function drawBackdrop(g2) {
  const x0 = viewX0 - 40, y0 = viewY0 - 40;
  const x1 = viewX1 + 40, y1 = viewY1 + 40;
  const skyR = Math.round(Math.max(650, (x1 - x0) * 0.55, (y1 - y0) * 0.72));
  const sky = grad('sky' + skyR, () => {
    const gr = g2.createRadialGradient(W * 0.5, H * 0.28, 0, W * 0.5, H * 0.28, skyR);
    gr.addColorStop(0, '#E3F4FF');
    gr.addColorStop(1, '#2B7FD9');
    return gr;
  });
  g2.fillStyle = sky;
  g2.fillRect(x0, y0, x1 - x0, y1 - y0);
  g2.save();
  g2.fillStyle = '#FFFFFF';
  g2.globalAlpha = 0.9;
  for (const [sx, sy, sr] of STARS_BG) {
    g2.beginPath(); g2.arc(sx, sy, sr, 0, Math.PI * 2); g2.fill();
  }
  g2.restore();
  g2.fillStyle = '#FFFFFF';
  for (const [hx, hy, hr] of HILLS_BG) {
    g2.beginPath(); g2.arc(hx, hy, hr, 0, Math.PI * 2); g2.fill();
  }
  const groundH = Math.max(H - GROUND_Y, y1 - GROUND_Y);
  g2.fillRect(x0, GROUND_Y, x1 - x0, groundH);
  g2.fillStyle = '#C1E8ED';
  g2.fillRect(x0, GROUND_Y, x1 - x0, 7);
  g2.fillStyle = '#FFFFFF';
  g2.fillRect(x0, GROUND_Y, x1 - x0, 3);
}

function drawDrift(g2, x0, x1, y, depth, lumpy) {
  if (depth < 0.04) return;
  const h = 3 + depth * 24;
  g2.save();
  g2.beginPath();
  g2.moveTo(x0, y + 3);
  if (lumpy) {
    const n = Math.max(3, Math.round((x1 - x0) / 78));
    let lx = x0, ly = y - h * 0.55;
    g2.lineTo(lx, ly);
    for (let i = 1; i <= n; i++) {
      const t = i / n, xx = x0 + (x1 - x0) * t;
      const yy = y - h * (0.5 + 0.5 * Math.abs(Math.sin(i * 2.3 + 0.7)));
      g2.quadraticCurveTo((lx + xx) / 2, Math.min(ly, yy) - h * 0.3, xx, yy);
      lx = xx; ly = yy;
    }
  } else {
    const r = Math.min(h * 0.85, (x1 - x0) / 2.2);
    g2.lineTo(x0, y - h + r);
    g2.quadraticCurveTo(x0, y - h, x0 + r, y - h);
    g2.lineTo(x1 - r, y - h);
    g2.quadraticCurveTo(x1, y - h, x1, y - h + r);
  }
  g2.lineTo(x1, y + 3);
  g2.closePath();
  g2.fillStyle = '#FFFFFF'; g2.globalAlpha = 0.94; g2.fill();
  g2.globalAlpha = 0.28; g2.fillStyle = '#6BB4FD';
  g2.fill();
  g2.restore();
}

function gearC(g2, S) {
  g2.save(); g2.lineCap = 'round';
  if (!has(S, 'sneakers')) for (const x of [76, 227.6, 95.6, 207.5]) {
    g2.fillStyle = '#5B3A1E'; g2.beginPath(); g2.roundRect(x - 10, 350, 20, 16, 5); g2.fill();
  }
  if (has(S, 'sneakers')) for (const [x, far] of [[76, 1], [227.6, 1], [95.6, 0], [207.5, 0]]) {
    g2.fillStyle = far ? '#D61F45' : '#FF2D55';
    g2.beginPath(); g2.roundRect(x - 13, 312, 28, 44, 9); g2.fill();
    g2.beginPath(); g2.roundRect(x - 32, 336, 47, 24, 12); g2.fill();
    g2.fillStyle = '#FFFFFF';
    g2.beginPath(); g2.ellipse(x - 25, 350, 10, 9, 0, 0, 7); g2.fill();
    g2.beginPath(); g2.roundRect(x - 35, 356, 53, 12, 6); g2.fill();
    g2.strokeStyle = '#22D3EE'; g2.lineWidth = 3;
    g2.beginPath(); g2.moveTo(x - 31, 362); g2.lineTo(x + 14, 362); g2.stroke();
    g2.strokeStyle = '#FFFFFF'; g2.lineWidth = 3;
    for (let y = 318; y < 340; y += 8) {
      g2.beginPath(); g2.moveTo(x - 9, y); g2.lineTo(x - 1, y + 6);
      g2.moveTo(x - 1, y); g2.lineTo(x - 9, y + 6); g2.stroke();
    }
    g2.fillStyle = '#FFFFFF'; g2.beginPath(); g2.arc(x + 7, 330, 6, 0, 7); g2.fill();
    g2.fillStyle = '#FF2D55'; g2.beginPath(); g2.arc(x + 7, 330, 2.5, 0, 7); g2.fill();
  }
  g2.restore();
}

function gearD(g2, S) {
  g2.save();
  if (has(S, 'blanket')) {
    g2.fillStyle = '#16A34A'; g2.strokeStyle = '#FDE047'; g2.lineWidth = 6;
    g2.beginPath(); g2.moveTo(110, 172); g2.lineTo(214, 172); g2.lineTo(214, 228);
    for (let x = 214; x > 110; x -= 13) g2.quadraticCurveTo(x - 6.5, 242, x - 13, 228);
    g2.closePath(); g2.fill(); g2.stroke();
    g2.fillStyle = '#FFFFFF'; g2.fillRect(110, 193, 104, 16);
    g2.fillStyle = '#FF2D55';
    for (let x = 118; x < 212; x += 16) {
      g2.beginPath(); g2.moveTo(x, 201); g2.lineTo(x + 5, 195);
      g2.lineTo(x + 10, 201); g2.lineTo(x + 5, 207); g2.closePath(); g2.fill();
    }
    g2.fillStyle = '#FDE047';
    for (const x of [110, 214]) {
      g2.beginPath(); g2.arc(x, 232, 6, 0, 7); g2.fill();
      g2.fillRect(x - 3, 232, 6, 16);
    }
  }
  g2.restore();
}

function gearA(g2, S) {
  const t = S.t, gust = S.gustT > 0;
  gearC(g2, S); gearD(g2, S);
  g2.save();
  if (!has(S, 'blanket') && S.snowDepth > 0.3) {
    g2.globalAlpha = Math.min(1, (S.snowDepth - 0.3) * 2); g2.fillStyle = '#F1F5F9';
    g2.beginPath(); g2.ellipse(160, 177, 45, 9, 0, 0, 7); g2.fill(); g2.globalAlpha = 1;
  }
  if (has(S, 'scarf')) {
    const f = (gust ? 3.2 : 1) * Math.sin(t * (gust ? 11 : 3)) * 5;
    g2.fillStyle = '#FF2D55';
    g2.beginPath(); g2.roundRect(50, 140, 52, 22, 10); g2.fill();
    g2.beginPath(); g2.moveTo(95, 144); g2.quadraticCurveTo(125, 142 + f, 150, 127 + f * 2);
    g2.quadraticCurveTo(128, 160 + f, 95, 160); g2.closePath(); g2.fill();
    g2.fillStyle = '#FFFFFF'; for (const x of [64, 84]) g2.fillRect(x, 140, 6, 22);
  }
  if (has(S, 'bells')) {
    const s = Math.sin(t * (gust ? 9 : 2.4)) * 3;
    g2.fillStyle = '#FF2D55'; g2.fillRect(54, 172, 46, 8);
    g2.fillStyle = '#FDE047';
    g2.beginPath(); g2.arc(60 + s, 191, 12, 0, 7); g2.fill();
    g2.fillStyle = '#FFFFFF';
    g2.beginPath(); g2.arc(56 + s, 187, 3.5, 0, 7); g2.fill();
  }
  g2.restore();
}

function gearB(g2, S) {
  const t = S.t;
  g2.save();
  if (has(S, 'goggles')) {
    g2.strokeStyle = '#FDE047'; g2.lineWidth = 8;
    g2.beginPath(); g2.moveTo(40, 106); g2.lineTo(97, 103); g2.stroke();
    g2.fillStyle = '#22D3EE'; g2.strokeStyle = '#FDE047'; g2.lineWidth = 5;
    g2.beginPath(); g2.ellipse(52, 110, 15, 13, 0, 0, 7); g2.fill(); g2.stroke();
    g2.fillStyle = '#FFFFFF';
    g2.beginPath(); g2.ellipse(47, 105, 5, 3.5, 0, 0, 7); g2.fill();
  }
  if (has(S, 'lights')) {
    [[60, 3, '#FF2D55'], [82, 7, '#39FF88']].forEach(([x, y, c]) => {
      g2.fillStyle = '#9CA3AF'; g2.fillRect(x - 5, y - 2, 10, 8);
      g2.fillStyle = c; g2.beginPath(); g2.ellipse(x, y - 13, 12, 14, 0, 0, 7); g2.fill();
      g2.fillStyle = '#FFFFFF';
      g2.beginPath(); g2.arc(x - 4, y - 18, 4, 0, 7); g2.fill();
    });
  }
  if (has(S, 'hat')) {
    g2.fillStyle = '#FF2D55';
    g2.beginPath(); g2.moveTo(60, 94); g2.lineTo(92, 50); g2.lineTo(100, 96); g2.closePath(); g2.fill();
    g2.fillStyle = '#FFFFFF';
    g2.beginPath(); g2.roundRect(56, 88, 48, 12, 6); g2.fill();
    g2.beginPath(); g2.arc(92, 48, 9, 0, 7); g2.fill();
  }
  if (has(S, 'nose')) {
    const p = 0.6 + 0.4 * Math.abs(Math.sin(t * 4));
    g2.fillStyle = 'rgba(255,45,85,' + (0.6 * p) + ')';
    g2.beginPath(); g2.arc(10, 125, 40 * p, 0, 7); g2.fill();
    g2.fillStyle = 'rgba(255,255,255,.9)';
    g2.beginPath(); g2.arc(6, 121, 4, 0, 7); g2.fill();
  }
  g2.restore();
}

function drawReindeer(g2, S) {
  if (!has(S, 'appear')) return;
  const r = PROPS.rudolph;
  if (!r.img.complete) return;
  const h = 90, k = h / r.h, w = r.w * k;
  const gy = SLEIGH_Y + 36, cxPos = DEER_X + 12;
  g2.save();
  g2.strokeStyle = 'rgba(201,138,70,.6)'; g2.lineWidth = 2;
  g2.setLineDash([5, 4]); g2.lineCap = 'round';
  g2.beginPath(); g2.moveTo(SLEIGH_X + 54, SLEIGH_Y - 17); g2.lineTo(cxPos - 10, gy - h * 0.45); g2.stroke();
  g2.setLineDash([]);
  g2.translate(cxPos, gy + Math.sin(S.t * 1.6) * 0.6);
  g2.scale(-1, 1); g2.translate(-w / 2, -h); g2.scale(k, k);
  g2.lineCap = 'round'; g2.lineJoin = 'round';
  g2.drawImage(r.img, 0, 0, r.w, r.h);
  gearA(g2, S); gearB(g2, S);
  g2.restore();
}

function drawIcon(g2, cat, x, y, s, v = 0) {
  const vIdx = v ? 1 : 0;
  const spec = TOY_ICONS[cat] && TOY_ICONS[cat][vIdx];
  const im = ICON_IMG[cat] && ICON_IMG[cat][vIdx];
  if (spec && im && im.complete && im.naturalWidth) {
    const maxDim = spec.size || 32;
    const fitK = maxDim / Math.max(spec.w, spec.h);
    const dw = spec.w * fitK;
    const dh = spec.h * fitK;
    g2.save();
    g2.translate(x, y);
    g2.scale(s, s);
    g2.drawImage(im, -dw / 2, -dh / 2, dw, dh);
    g2.restore();
    return;
  }
  g2.save(); g2.translate(x, y); g2.scale(s, s);
  g2.lineWidth = 2.2; g2.lineJoin = 'round'; g2.lineCap = 'round';
  if (cat === 0) {
    if (v === 0) {
      g2.fillStyle = '#03B4C9'; g2.strokeStyle = '#FFF';
      g2.beginPath(); g2.arc(0, 0, 13, 0, 7); g2.fill(); g2.stroke();
      g2.strokeStyle = 'rgba(255,255,255,.85)'; g2.lineWidth = 1.8;
      g2.beginPath(); g2.moveTo(-13, -3); g2.quadraticCurveTo(0, -9, 13, -3); g2.stroke();
      g2.beginPath(); g2.moveTo(-13, 4); g2.quadraticCurveTo(0, 10, 13, 4); g2.stroke();
    } else {
      g2.save();
      g2.beginPath(); g2.arc(0, 0, 13, 0, 7);
      g2.fillStyle = '#FFFFFF'; g2.fill();
      g2.clip();
      g2.fillStyle = '#0F172A'; g2.strokeStyle = '#0F172A'; g2.lineWidth = 1.5;
      g2.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        const px = Math.cos(a) * 5.2, py = Math.sin(a) * 5.2;
        if (i === 0) g2.moveTo(px, py); else g2.lineTo(px, py);
      }
      g2.closePath(); g2.fill();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        g2.beginPath();
        g2.moveTo(Math.cos(a) * 4.8, Math.sin(a) * 4.8);
        g2.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
        g2.stroke();
        g2.beginPath();
        g2.arc(Math.cos(a) * 13.4, Math.sin(a) * 13.4, 3.8, 0, 7);
        g2.fill();
      }
      g2.restore();
      g2.strokeStyle = '#03B4C9'; g2.lineWidth = 2.0;
      g2.beginPath(); g2.arc(0, 0, 13, 0, 7); g2.stroke();
    }
  } else if (cat === 1) {
    if (v === 0) {
      g2.fillStyle = '#FFE14D'; g2.strokeStyle = '#FFF';
      g2.beginPath();
      g2.moveTo(-15, 5); g2.lineTo(-15, -1); g2.lineTo(-8, -1); g2.lineTo(-2, -9);
      g2.lineTo(8, -9); g2.lineTo(12, -1); g2.lineTo(16, -1); g2.lineTo(16, 5);
      g2.closePath(); g2.fill(); g2.stroke();
      for (const wx of [-8, 9]) {
        g2.fillStyle = '#41474C'; g2.beginPath(); g2.arc(wx, 6.5, 4.5, 0, 7); g2.fill();
        g2.strokeStyle = '#3399FF'; g2.lineWidth = 1.5; g2.stroke();
      }
    } else {
      g2.fillStyle = '#FFE14D'; g2.strokeStyle = '#FFF'; g2.lineWidth = 2;
      g2.beginPath();
      g2.moveTo(-14, 5); g2.lineTo(-14, -9); g2.lineTo(-4, -9); g2.lineTo(-4, -3);
      g2.lineTo(5, -3); g2.lineTo(5, -11); g2.lineTo(10, -11); g2.lineTo(10, -3);
      g2.lineTo(13, -3); g2.lineTo(15, 5); g2.closePath();
      g2.fill(); g2.stroke();
      g2.fillStyle = '#3399FF';
      g2.fillRect(-11.5, -6.5, 5, 4.5);
      for (const wx of [-9.5, -1, 7.5]) {
        g2.fillStyle = '#41474C'; g2.beginPath(); g2.arc(wx, 6.8, 3.6, 0, 7); g2.fill();
        g2.strokeStyle = '#3399FF'; g2.lineWidth = 1.3; g2.stroke();
      }
    }
  } else if (cat === 2) {
    if (v === 0) {
      g2.lineWidth = 7.5; g2.strokeStyle = '#FF3333';
      g2.beginPath(); g2.moveTo(-5, 13); g2.lineTo(-5, -3);
      g2.quadraticCurveTo(-5, -13, 4, -13); g2.quadraticCurveTo(12, -13, 8, -4); g2.stroke();
      g2.strokeStyle = '#FFF'; g2.setLineDash([3.5, 6.5]); g2.stroke(); g2.setLineDash([]);
    } else {
      g2.fillStyle = '#FFE14D'; g2.strokeStyle = '#FFF'; g2.lineWidth = 1.8;
      g2.beginPath();
      g2.moveTo(-10, 2); g2.lineTo(10, 2); g2.lineTo(7.5, 12.5); g2.lineTo(-7.5, 12.5);
      g2.closePath(); g2.fill(); g2.stroke();
      g2.strokeStyle = '#D97706'; g2.lineWidth = 1.3;
      g2.beginPath(); g2.moveTo(-3.5, 3.5); g2.lineTo(-2.5, 11); g2.stroke();
      g2.beginPath(); g2.moveTo(3.5, 3.5); g2.lineTo(2.5, 11); g2.stroke();
      g2.fillStyle = '#FFFFFF'; g2.strokeStyle = '#FF3333'; g2.lineWidth = 2;
      g2.beginPath();
      g2.moveTo(-11, 2.5);
      g2.arc(-6.5, -1, 4.8, Math.PI * 0.9, Math.PI * 1.85);
      g2.arc(0, -3.5, 5.5, Math.PI * 1.1, Math.PI * 1.9);
      g2.arc(6.5, -1, 4.8, Math.PI * 1.15, Math.PI * 0.1);
      g2.closePath(); g2.fill(); g2.stroke();
      g2.fillStyle = '#FF3333'; g2.strokeStyle = '#FFF'; g2.lineWidth = 1.5;
      g2.beginPath(); g2.arc(0, -10.5, 3.5, 0, 7); g2.fill(); g2.stroke();
    }
  } else if (cat === 3) {
    if (v === 0) {
      g2.fillStyle = '#4802B8'; g2.strokeStyle = '#FFF';
      g2.beginPath(); g2.rect(-14, 0, 28, 9); g2.fill(); g2.stroke();
      g2.fillStyle = '#6F00FF';
      g2.beginPath(); g2.rect(-11, -9, 24, 9); g2.fill(); g2.stroke();
      g2.strokeStyle = '#3399FF'; g2.lineWidth = 1.6;
      g2.beginPath(); g2.moveTo(-7, -4.5); g2.lineTo(7, -4.5); g2.stroke();
      g2.beginPath(); g2.moveTo(-9, 4.5); g2.lineTo(9, 4.5); g2.stroke();
    } else {
      g2.fillStyle = '#6F00FF'; g2.strokeStyle = '#FFF'; g2.lineWidth = 2;
      g2.beginPath();
      g2.moveTo(0, -7.5);
      g2.quadraticCurveTo(-7, -11.5, -14.5, -9);
      g2.lineTo(-14.5, 8.5);
      g2.quadraticCurveTo(-7, 6.5, 0, 10.5);
      g2.quadraticCurveTo(7, 6.5, 14.5, 8.5);
      g2.lineTo(14.5, -9);
      g2.quadraticCurveTo(7, -11.5, 0, -7.5);
      g2.closePath(); g2.fill(); g2.stroke();
      g2.strokeStyle = '#FFFFFF'; g2.lineWidth = 2;
      g2.beginPath(); g2.moveTo(0, -7.5); g2.lineTo(0, 10); g2.stroke();
      g2.strokeStyle = '#3399FF'; g2.lineWidth = 1.6;
      for (const py of [-3, 1.5]) {
        g2.beginPath(); g2.moveTo(-10.5, py - 1); g2.lineTo(-3.5, py); g2.stroke();
        g2.beginPath(); g2.moveTo(3.5, py); g2.lineTo(10.5, py - 1); g2.stroke();
      }
    }
  } else {
    if (v === 0) {
      g2.fillStyle = '#17A167'; g2.strokeStyle = '#FFF';
      for (const ex of [-9, 9]) { g2.beginPath(); g2.arc(ex, -9, 5.2, 0, 7); g2.fill(); }
      g2.fillStyle = '#32A658'; g2.beginPath(); g2.arc(0, 1, 12.5, 0, 7); g2.fill();
      g2.fillStyle = '#1D1D1D';
      for (const ex of [-4.5, 4.5]) { g2.beginPath(); g2.arc(ex, -2, 1.8, 0, 7); g2.fill(); }
      g2.fillStyle = '#FFF'; g2.beginPath(); g2.ellipse(0, 6, 5.2, 4, 0, 0, 7); g2.fill();
      g2.fillStyle = '#1D1D1D'; g2.beginPath(); g2.arc(0, 4.5, 1.8, 0, 7); g2.fill();
    } else {
      g2.fillStyle = '#17A167'; g2.strokeStyle = '#FFF'; g2.lineWidth = 1.8;
      g2.beginPath(); g2.moveTo(-10.5, -2); g2.lineTo(-12, -14); g2.lineTo(-3, -4); g2.closePath(); g2.fill(); g2.stroke();
      g2.beginPath(); g2.moveTo(10.5, -2); g2.lineTo(12, -14); g2.lineTo(3, -4); g2.closePath(); g2.fill(); g2.stroke();
      g2.fillStyle = '#32A658'; g2.strokeStyle = '#FFF'; g2.lineWidth = 1.8;
      g2.beginPath(); g2.roundRect(-11.5, -5.5, 23, 17.5, 6); g2.fill(); g2.stroke();
      g2.fillStyle = '#1D1D1D';
      for (const ex of [-5.2, 5.2]) { g2.beginPath(); g2.arc(ex, 0.5, 1.9, 0, 7); g2.fill(); }
      g2.fillStyle = '#FFFFFF';
      g2.beginPath(); g2.arc(-2.6, 6.2, 3.8, 0, 7); g2.arc(2.6, 6.2, 3.8, 0, 7); g2.fill();
      g2.fillStyle = '#1D1D1D';
      g2.beginPath(); g2.arc(0, 3.8, 2.0, 0, 7); g2.fill();
    }
  }
  g2.restore();
}

function drawWrapped(g2, x, y, s, variant = 0) {
  const idx = Math.abs(Math.round(Number(variant) || 0)) % PRESENT_IMG.length;
  const im = PRESENT_IMG[idx];
  g2.save();
  g2.translate(x, y);
  g2.scale(s, s);
  if (im && im.complete && im.naturalWidth) {
    g2.drawImage(im, -16, -16, 32, 32);
  } else {
    g2.fillStyle = idx === 0 ? '#00C1F2' : '#D93670';
    g2.fillRect(-15, -14, 30, 28);
    g2.fillStyle = '#FFE14D';
    g2.fillRect(-2.5, -14, 5, 28);
    g2.fillRect(-15, -6, 30, 4.5);
  }
  g2.restore();
}

function drawIconBadge(g2, cat, x, y, s, v = 0) {
  const c = CATS[cat];
  g2.save(); g2.translate(x, y); g2.scale(s, s);
  g2.fillStyle = c.glow;
  g2.beginPath(); g2.arc(0, 0, GIFT_R + 7, 0, 7); g2.fill();
  g2.fillStyle = 'rgba(15,23,42,.85)';
  g2.beginPath(); g2.arc(0, 0, GIFT_R + 2, 0, 7); g2.fill();
  g2.strokeStyle = c.color; g2.lineWidth = 2.4;
  g2.beginPath(); g2.arc(0, 0, GIFT_R + 2, 0, 7); g2.stroke();
  g2.restore();
  drawIcon(g2, cat, x, y, 1.02 * s, v);
}

function drawSnowballOnBelt(g2, g) {
  const r = TUNE.snowballRadius || 31.5;
  const sz = r * 2;
  const yOff = g.state === 'falling' ? 0 : -6.5;
  const ang = reduceMotion ? 0 : (g.state === 'falling' ? (g.spin || 0) : (g.tilt || 0));
  const sbImg = PROPS.snowball && PROPS.snowball.img;
  g2.save();
  g2.translate(0, yOff);
  g2.rotate(ang);
  if (sbImg && sbImg.complete && sbImg.naturalWidth) {
    g2.drawImage(sbImg, -sz / 2, -sz / 2, sz, sz);
  } else {
    g2.fillStyle = '#FFFFFF';
    g2.beginPath();
    g2.arc(0, 0, r, 0, Math.PI * 2);
    g2.fill();
  }
  g2.restore();
}

function drawGift(g2, g) {
  g2.save();
  if (g.state === 'belt' && g.x < 44) { g2.beginPath(); g2.rect(18, 0, W, H); g2.clip(); }
  g2.translate(g.x, g.y);
  if (g.isSnowball) {
    drawSnowballOnBelt(g2, g);
    g2.restore();
    return;
  }
  let drawToyBody = true;
  if (g.state === 'fading') {
    const a = Math.max(0, Math.min(1, g.fadeAlpha !== undefined ? g.fadeAlpha : 1));
    const sc = g.fadeScale !== undefined ? g.fadeScale : (0.72 + 0.28 * a);
    if (a <= 0.01 || sc <= 0.02) {
      drawToyBody = false;
    } else {
      g2.globalAlpha *= a;
      g2.scale(sc, sc);
    }
  } else if (g.state === 'inBin') {
    g2.scale(0.80, 0.80);
  }
  if (drawToyBody) {
    if (g.tilt) g2.rotate(g.tilt);
    if (g.spin && (g.state === 'toBin' || g.state === 'landed')) g2.rotate(Math.sin(g.spin) * 0.28);
    if (g.wrapped) drawWrapped(g2, 0, 0, 0.92, g.id || g.cat || 0);
    else {
      const c = CATS[g.cat];
      g2.fillStyle = c.glow; g2.beginPath(); g2.arc(0, 0, GIFT_R + 7, 0, 7); g2.fill();
      g2.fillStyle = 'rgba(15,23,42,.85)'; g2.beginPath(); g2.arc(0, 0, GIFT_R + 2, 0, 7); g2.fill();
      g2.strokeStyle = c.color; g2.lineWidth = 2.4;
      g2.beginPath(); g2.arc(0, 0, GIFT_R + 2, 0, 7); g2.stroke();
      drawIcon(g2, g.cat, 0, 0, 1.02, g.v || 0);
    }
  }
  g2.restore();
}

// While slowed by a snowball the elf becomes a snowman: front view standing still, side view walking.
// Stick arms hold the carried toys out beside or in front of the middle snowball (toys are drawn after this).
// Drawn at the snowman's feet (0, 0); flip is -1 when it faces left in the side view.
function drawSnowmanLocal(g2, pics, elfChoice, moving, facing, toys, flip, armAlpha = 1) {
  const im = moving ? pics.side : pics.front;
  if (!im.complete || !im.naturalWidth) return false;
  const h = snowmanHeight(elfChoice);
  const w = h * SNOWMAN_BOX.w / SNOWMAN_BOX.h;
  g2.save();
  if (flip < 0) g2.scale(-1, 1);
  g2.drawImage(im, -w / 2, -h, w, h);
  g2.restore();
  // Stick arms: one arm picture, turned to each arm's direction and stretched along its length only
  if (armAlpha > 0.01 && SNOWMAN_ARM_IMG.complete && SNOWMAN_ARM_IMG.naturalWidth) {
    const u = h / SNOWMAN_BOX.h;  // game px per snowman art unit
    const A = SNOWMAN_ARM_BOX;
    g2.save();
    g2.globalAlpha *= armAlpha;
    for (const a of snowmanArms(h, moving, facing, toys)) {
      const dx = a.hx - a.sx, dy = a.hy - a.sy;
      g2.save();
      g2.translate(a.sx, a.sy);
      g2.rotate(Math.atan2(dy, dx));
      g2.scale(Math.hypot(dx, dy) / A.len, u);
      g2.drawImage(SNOWMAN_ARM_IMG, A.x, A.y, A.w, A.h);
      g2.restore();
    }
    g2.restore();
  }
  return true;
}

const smoothStep = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
const lerpN = (a, b, u) => a + (b - a) * u;
const elfHop = (e, moving) => (e.climbing ? -Math.abs(Math.sin(e.bob)) * 2 : (moving ? -Math.abs(Math.sin(e.bob)) * 3 : 0));

// The elf's art box at its feet (0, 0)
function elfArt(elfChoice, moving) {
  const d = ELVES[elfChoice] || ELVES[0];
  const v = moving ? d.side : d.front;
  const k = ELF_SCALE;
  return { k, w: v.w * k, h: v.h * k, pad: (v.pad || 0) * k };
}

// Where the elf's own hat sits on the elf, and on the snowman's head (a little bigger), at the feet (0, 0)
function hatAtElf(elfChoice, moving) {
  const A = elfArt(elfChoice, moving);
  const b = (ELF_HAT_ART[elfChoice] || ELF_HAT_ART[0])[moving ? 'side' : 'front'].box;
  return { x: -A.w / 2 + b[0] * A.k, y: -A.h + A.pad + b[1] * A.k, w: b[2] * A.k, h: b[3] * A.k };
}
function hatAtSnowman(elfChoice, moving) {
  // Every snowman wears its hat the same way: the white trim is as wide as the snowman's head and sits on top
  // of it (its bottom a little below the top of the head); the cone stands up out of it
  const A = elfArt(elfChoice, moving);
  const art = (ELF_HAT_ART[elfChoice] || ELF_HAT_ART[0])[moving ? 'side' : 'front'];
  const b = art.box, t = art.trimBox;
  const u = snowmanHeight(elfChoice) / SNOWMAN_BOX.h;
  const headW = 24.4 * u, headH = 23.4 * u, headTop = -(SNOWMAN_BOX.h - 19.3) * u;
  const front = (ELF_HAT_ART[elfChoice] || ELF_HAT_ART[0]).front.trimBox;
  const s = (headW * 0.95) / (front[2] * ELF_SCALE);  // hat scale, the same for the front and side views
  const trimCx = 0, trimBottom = headTop + headH * 0.3;
  const w = b[2] * A.k * s, h = b[3] * A.k * s;
  return { x: trimCx - (t[0] + t[2] / 2) * A.k * s, y: trimBottom - (t[1] + t[3]) * A.k * s, w, h };
}
// The hat's white trim on its own, drawn over the snowman's head, with a soft light grey underside (the same
// grey as the snowballs' shading) so the white trim shows against the white snow
const TRIM_SHADE = {};
function drawHatTrimLocal(g2, elfChoice, moving, box, flip, shade) {
  const view = moving ? 'side' : 'front';
  const im = (HAT_TRIM_IMG[elfChoice] || HAT_TRIM_IMG[0])[view];
  if (!im.complete || !im.naturalWidth) return;
  g2.save();
  if (flip < 0) g2.scale(-1, 1);
  if (shade > 0.01) {
    const key = elfChoice + view;
    let c = TRIM_SHADE[key];
    if (!c) {
      c = TRIM_SHADE[key] = document.createElement('canvas');
      c.width = im.naturalWidth * 2; c.height = im.naturalHeight * 2;
      const x = c.getContext('2d');
      x.drawImage(im, 0, 0, c.width, c.height);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = '#D6DCE4';
      x.fillRect(0, 0, c.width, c.height);
    }
    g2.save();
    g2.globalAlpha *= shade;
    g2.drawImage(c, box.x, box.y + box.h * 0.06, box.w, box.h);
    g2.restore();
  }
  g2.drawImage(im, box.x, box.y, box.w, box.h);
  g2.restore();
}
function drawHatLocal(g2, elfChoice, moving, box, flip) {
  const im = (HAT_IMG[elfChoice] || HAT_IMG[0])[moving ? 'side' : 'front'];
  if (!im.complete || !im.naturalWidth) return;
  g2.save();
  if (flip < 0) g2.scale(-1, 1);
  g2.drawImage(im, box.x, box.y, box.w, box.h);
  g2.restore();
}

// The elf without its hat (the hat is drawn on its own so it can stay on top while the snow forms)
const HATLESS = {};
function hatlessElf(elfChoice, moving) {
  const key = elfChoice + (moving ? 's' : 'f');
  if (HATLESS[key]) return HATLESS[key];
  const view = moving ? 'side' : 'front';
  const im = (ELF_IMG[elfChoice] || ELF_IMG[0])[view];
  const hat = (HAT_IMG[elfChoice] || HAT_IMG[0])[view];
  if (!im.complete || !im.naturalWidth || !hat.complete || !hat.naturalWidth) return null;
  const d = ELVES[elfChoice] || ELVES[0];
  const v = d[view];
  const sc = 4 * ELF_SCALE;  // canvas px per elf art unit
  const c = document.createElement('canvas');
  c.width = Math.ceil(v.w * sc);
  c.height = Math.ceil(v.h * sc);
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-out';
  const b = (ELF_HAT_ART[elfChoice] || ELF_HAT_ART[0])[view].box;
  for (const [ox, oy] of [[0, 0], [-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]]) {
    x.drawImage(hat, b[0] * sc + ox, b[1] * sc + oy, b[2] * sc, b[3] * sc);
  }
  HATLESS[key] = c;
  return c;
}
// The elf's own art (with its hat), at its feet (0, 0)
function drawElfArtLocal(g2, elfChoice, moving, flip) {
  const im = (ELF_IMG[elfChoice] || ELF_IMG[0])[moving ? 'side' : 'front'];
  if (!im.complete || !im.naturalWidth) return;
  const A = elfArt(elfChoice, moving);
  g2.save();
  if (flip < 0) g2.scale(-1, 1);
  g2.drawImage(im, -A.w / 2, -A.h + A.pad, A.w, A.h);
  g2.restore();
}
function drawElfLocal(g2, elfChoice, moving, flip) {
  const c = hatlessElf(elfChoice, moving);
  if (!c) return;
  const A = elfArt(elfChoice, moving);
  g2.save();
  if (flip < 0) g2.scale(-1, 1);
  g2.drawImage(c, -A.w / 2, -A.h + A.pad, A.w, A.h);
  g2.restore();
}

// Soft wavy edge of the snow as it climbs up the elf
function snowLinePath(g2, y, phase, below) {
  g2.beginPath();
  const pts = [];
  for (let x = -70; x <= 70; x += 4) pts.push([x, y + 2.6 * Math.sin(x * 0.42 + phase) + 1.6 * Math.sin(x * 0.17 - phase * 0.7)]);
  if (below) {
    g2.moveTo(-70, 12);
    for (const [px, py] of pts) g2.lineTo(px, py);
    g2.lineTo(70, 12);
  } else {
    g2.moveTo(-70, -240);
    g2.lineTo(70, -240);
    for (let i = pts.length - 1; i >= 0; i--) g2.lineTo(pts[i][0], pts[i][1]);
  }
  g2.closePath();
}

// The snowball that rolls off the belt onto the elf, wherever the elf is on the belt side of the floor: it is
// aimed at the elf every frame (so it lands where the elf is, even while walking). Right under the belt edge
// it is a short drop; further away it rolls off in a low arc, turning as it goes and picking up a little snow.
// When it lands it squashes into the snow at the feet.
function drawLandingBall(g2, S, e, elfChoice, hop) {
  const hit = S.snowHit;
  const im = PROPS.snowball && PROPS.snowball.img;
  if (!hit || !im || !im.complete || !im.naturalWidth || reduceMotion) return;
  const bt = (S.uiT || 0) - hit.t0;
  const T = hit.land || 0.17;
  const r0 = TUNE.snowballRadius || 31.5;
  const endT = T + 0.1;
  if (bt < 0 || bt >= endT) return;
  const r1 = r0 * 1.08;
  const lx = e.x;
  const ly = hit.again ? e.y + hop - snowmanHeight(elfChoice) * 0.45 : e.y + hop - r1;
  const far = Math.min(1, Math.abs(lx - hit.x) / 80);  // 0 right under the belt edge, 1 from 80 px away
  const spinAt = (x, u) => (x - hit.x) / r1 + u * 1.2 * (1 - far);
  g2.save();
  if (bt < T) {
    const u = bt / T;
    // Sideways: eases out for a short drop, steady (like a ball thrown off the edge) when it has far to go
    const ux = far * u + (1 - far) * (1 - (1 - u) * (1 - u));
    const x = hit.x + (lx - hit.x) * ux;
    // Down: speeds up as it falls, with a little lift off the belt edge when it has far to go
    const lift = 12 * far;
    const y = hit.y + (ly - hit.y) * u * u - lift * 4 * u * (1 - u);
    const r = r0 + (r1 - r0) * u;
    g2.translate(x, y);
    g2.rotate(spinAt(x, u));
    g2.drawImage(im, -r, -r, r * 2, r * 2);
  } else {
    // Landed: it turns plain white as it joins the snow (no see-through ball), then melts into it
    const v = (bt - T) / (endT - T);
    const spin = spinAt(lx, 1);
    const white = SNOWBALL_PLAIN_IMG.complete && SNOWBALL_PLAIN_IMG.naturalWidth ? SNOWBALL_PLAIN_IMG : null;
    const toWhite = smoothStep(v / 0.45);
    const fade = 1 - smoothStep((v - 0.35) / 0.5);
    const drawBall = (rr) => {
      g2.globalAlpha = fade;
      g2.drawImage(im, -rr, -rr, rr * 2, rr * 2);
      if (white) {
        g2.globalAlpha = fade * toWhite;
        g2.drawImage(white, -rr, -rr, rr * 2, rr * 2);
      }
    };
    if (hit.again) {
      g2.translate(lx, ly);
      g2.rotate(spin);
      drawBall(r1 * (1 - 0.08 * v));
    } else {
      const ground = ly + r1;
      const sy = 1 - 0.75 * v * v, sx = 1 + 0.12 * v;
      g2.translate(lx, ground);
      g2.scale(sx, sy);
      g2.translate(0, -r1);
      g2.rotate(spin);
      drawBall(r1);
    }
  }
  g2.restore();
}

// The snowball rolls onto the elf and the snow wraps it from the feet up into the snowman, which wears the
// elf's own hat; at the end of the slowdown the snow falls off. All of it happens
// inside the slowdown while the player keeps moving, and the snow moves with the elf.
function drawSnowmanAnim(g2, S, e, elfChoice, moving, sn) {
  const pics = SNOWMAN_IMG[elfChoice] || SNOWMAN_IMG[0];
  const sh = snowmanHeight(elfChoice);
  const u = sh / SNOWMAN_BOX.h;
  const flip = moving && e.facing < 0 ? -1 : 1;
  const toys = (e.bag || []).length;
  const snowHop = moving ? -Math.abs(Math.sin(e.bob)) * 2 : 0;
  const hop = lerpN(elfHop(e, moving), snowHop, sn.amount);
  const hatE = hatAtElf(elfChoice, moving), hatS = hatAtSnowman(elfChoice, moving);
  const hatBox = (p) => ({ x: lerpN(hatE.x, hatS.x, p), y: lerpN(hatE.y, hatS.y, p), w: lerpN(hatE.w, hatS.w, p), h: lerpN(hatE.h, hatS.h, p) });
  g2.save();
  g2.translate(e.x, e.y + hop);
  if (sn.phase === 'roll') {
    const t = sn.t;
    const phase = t * 9;
    let hatP;
    // Snow height: it fills up under the landing ball (hidden by it), so as the ball squashes the snow is
    // already there, then keeps climbing smoothly to the top of the head
    // (all timed from when the snowball actually lands, which is a little later when the elf is further away)
    const land = (S.snowHit && S.snowHit.land) || 0.17;
    const end = snowRollEnd(S.snowHit);
    const ballTop = 2 * (TUNE.snowballRadius || 31.5) * 1.08;
    const hFill = smoothStep((t - (land - 0.01)) / 0.06) * Math.min(ballTop * 0.92, sh * 0.62);
    const hRise = lerpN(sh * 0.62, sh + 8, smoothStep((t - (land + 0.05)) / (end - land - 0.05)));
    const p = t < land - 0.01 ? 0 : 1;
    const y = 4 - (t < land + 0.05 ? hFill : Math.max(hFill, hRise));
    // Until the snow reaches the hat's trim this is the elf exactly as drawn (its own art, hat and all); then
    // the hat comes off the elf art and goes on the snowman: it is drawn before the snow, so the snowman's
    // head covers the bottom of the hat the way the elf's face does, and it settles onto the head
    const hatSwapY = hatE.y + hatE.h * 0.45;
    const top = -(sh + 8);
    const onSnowman = y <= hatSwapY;
    hatP = onSnowman ? smoothStep((hatSwapY - y) / (hatSwapY - top)) : 0;
    g2.save(); snowLinePath(g2, y, phase, false); g2.clip();
    if (onSnowman) drawElfLocal(g2, elfChoice, moving, flip); else drawElfArtLocal(g2, elfChoice, moving, flip);
    g2.restore();
    // The rising snow pushes the hat up: it rides on top of the snow until it reaches its place on the head
    let hb = null;
    if (onSnowman) {
      const art = (ELF_HAT_ART[elfChoice] || ELF_HAT_ART[0])[moving ? 'side' : 'front'];
      const tb = (art.trimBox[1] + art.trimBox[3]) / art.box[3];  // trim bottom, as a fraction of the hat height
      const rideOff = hatE.y + tb * hatE.h - hatSwapY;
      hb = hatBox(hatP);
      hb.y = Math.max(hatS.y, Math.min(hb.y, y + rideOff - tb * hb.h));
      drawHatLocal(g2, elfChoice, moving, hb, flip);
    }
    if (p > 0) {
      g2.save(); snowLinePath(g2, y, phase, true); g2.clip();
      drawSnowmanLocal(g2, pics, elfChoice, moving, e.facing, toys, flip, 0);
      g2.restore();
    }
    if (onSnowman) drawHatTrimLocal(g2, elfChoice, moving, hb, flip, hatP);
    // Stick arms come out as the snow finishes forming
    const armA = smoothStep((t - (end - 0.13)) / 0.13);
    if (armA > 0) {
      g2.save(); g2.globalAlpha = armA;
      drawSnowmanArmsOnly(g2, elfChoice, moving, e.facing, toys);
      g2.restore();
    }
  } else if (sn.phase === 'snow') {
    drawHatLocal(g2, elfChoice, moving, hatS, flip);
    drawSnowmanLocal(g2, pics, elfChoice, moving, e.facing, toys, flip, 1);
    drawHatTrimLocal(g2, elfChoice, moving, hatS, flip, 1);
  } else {
    // The snow falls off: it slides down into a heap that melts away
    const q = sn.q;
    // The hat goes back onto the elf first; once the snow has slid below the hat's trim it is the elf's own art
    // The hat rides back down on the sliding snow onto the elf's head
    const slide = sh * 0.95 * q * q;
    const hatP = 1 - Math.min(1, slide / Math.max(2, hatE.y - hatS.y));
    const bodyTop = -sh + slide;
    const elfArtBack = hatP <= 0 && bodyTop > hatE.y + hatE.h * 0.45;
    if (elfArtBack) {
      drawElfArtLocal(g2, elfChoice, moving, flip);
    } else {
      drawElfLocal(g2, elfChoice, moving, flip);
      drawHatLocal(g2, elfChoice, moving, hatBox(hatP), flip);
    }
    g2.save();
    g2.beginPath(); g2.rect(-90, -260, 180, 262); g2.clip();
    const s = q * q;
    g2.globalAlpha = 1 - smoothStep((q - 0.6) / 0.4);
    g2.translate(0, sh * 0.95 * s);
    g2.scale(1 + 0.25 * q, 1);
    drawSnowmanLocal(g2, pics, elfChoice, moving, e.facing, toys, flip, 0);
    g2.restore();
    if (!elfArtBack) drawHatTrimLocal(g2, elfChoice, moving, hatBox(hatP), flip, hatP);
    const armA = 1 - smoothStep(q / 0.4);
    if (armA > 0) {
      g2.save(); g2.globalAlpha = armA;
      drawSnowmanArmsOnly(g2, elfChoice, moving, e.facing, toys);
      g2.restore();
    }
  }
  g2.restore();
  drawLandingBall(g2, S, e, elfChoice, hop);
}
function drawSnowmanArmsOnly(g2, elfChoice, moving, facing, toys) {
  if (!SNOWMAN_ARM_IMG.complete || !SNOWMAN_ARM_IMG.naturalWidth) return;
  const h = snowmanHeight(elfChoice);
  const u = h / SNOWMAN_BOX.h;
  const A = SNOWMAN_ARM_BOX;
  for (const a of snowmanArms(h, moving, facing, toys)) {
    const dx = a.hx - a.sx, dy = a.hy - a.sy;
    g2.save();
    g2.translate(a.sx, a.sy);
    g2.rotate(Math.atan2(dy, dx));
    g2.scale(Math.hypot(dx, dy) / A.len, u);
    g2.drawImage(SNOWMAN_ARM_IMG, A.x, A.y, A.w, A.h);
    g2.restore();
  }
}

// Draws the elf, or while slowed by a snowball, the snowball rolling onto it and the snowman
function drawElf(g2, S, e, elfChoice) {
  const moving = e.bob !== 0 || e.climbing;
  const sn = snowState(S, reduceMotion);
  if (!sn || !hatlessElf(elfChoice, moving)) {
    drawElfBody(g2, S, e, elfChoice, moving);
    return;
  }
  drawSnowmanAnim(g2, S, e, elfChoice, moving, sn);
}

function drawElfBody(g2, S, e, elfChoice, moving) {
  const d = ELVES[elfChoice] || ELVES[0];
  const pics = ELF_IMG[elfChoice] || ELF_IMG[0];
  const im = moving ? pics.side : pics.front;
  if (!im.complete || !im.naturalWidth) return;
  const v = moving ? d.side : d.front;
  const k = ELF_SCALE;
  const w = v.w * k, h = v.h * k;
  const footPad = (v.pad || 0) * k;
  const hop = e.climbing ? -Math.abs(Math.sin(e.bob)) * 2 : (moving ? -Math.abs(Math.sin(e.bob)) * 3 : 0);
  const resting = Boolean(S && S.relaxT > 0 && !moving && !e.climbing && !reduceMotion);
  const bPhase = resting ? (S.t || 0) * 3.8 : 0;
  const bSin = resting ? Math.sin(bPhase) : 0;

  g2.save();
  g2.translate(e.x, e.y + hop);
  if (resting) {
    // Gentle squash and stretch anchored at the feet while catching breath
    g2.scale(1 - 0.028 * bSin, 1 + 0.036 * bSin);
  }
  if (moving && e.facing < 0) g2.scale(-1, 1);
  g2.drawImage(im, -w / 2, -h + footPad, w, h);
  g2.restore();

  // Small frosty breath puff on each breath out during the break
  if (resting) {
    const cyc = ((bPhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    // Exhale occurs as sin(bPhase) falls from +1 to -1 (cyc in [PI/2, 3*PI/2])
    if (cyc >= Math.PI * 0.45 && cyc <= Math.PI * 1.45) {
      const p = (cyc - Math.PI * 0.45) / Math.PI;
      const alpha = Math.sin(p * Math.PI) * 0.72;
      const dir = e.facing >= 0 ? 1 : -1;
      const mx0 = e.x + dir * 7;
      const my0 = e.y - h * 0.77;
      g2.save();
      for (let i = 0; i < 3; i++) {
        const ip = Math.min(1, Math.max(0, p - i * 0.12));
        if (ip <= 0) continue;
        const px = mx0 + dir * (4 + ip * 16 + i * 3.5);
        const py = my0 - ip * 8 - i * 2;
        const pr = 2.4 + ip * 3.4 + i * 0.8;
        g2.fillStyle = i === 0
          ? `rgba(255,255,255,${(alpha * 0.85).toFixed(3)})`
          : `rgba(224,242,254,${(alpha * 0.65).toFixed(3)})`;
        g2.beginPath();
        g2.arc(px, py, pr, 0, Math.PI * 2);
        g2.fill();
      }
      g2.restore();
    }
  }
}

function drawPadlock(g2, x, y, s) {
  g2.save(); g2.translate(x, y); g2.scale(s, s);
  g2.strokeStyle = '#74797E'; g2.lineWidth = 2.6; g2.lineCap = 'round';
  g2.beginPath(); g2.arc(0, -4, 5.5, Math.PI, 0); g2.stroke();
  g2.fillStyle = '#B9BDC3'; g2.strokeStyle = '#74797E'; g2.lineWidth = 1.6;
  g2.beginPath(); g2.roundRect(-8, -4, 16, 13, 2.5); g2.fill(); g2.stroke();
  g2.restore();
}

function drawFloorBelt(g2, S, f) {
  const by = beltY(f);
  const bx0 = 18, bw = 188, bh = 20;
  g2.save();
  // Solid flat belt band (no outlines, no gradients)
  g2.fillStyle = '#41474C';
  g2.beginPath();
  g2.roundRect(bx0, by, bw, bh, 5);
  g2.fill();

  g2.fillStyle = '#565D63';
  g2.beginPath();
  g2.roundRect(bx0 + 3, by + 3, bw - 6, bh - 6, 3);
  g2.fill();
  g2.clip();

  // Flat moving chevrons showing rightward belt direction
  const bt = S.beltAnimT !== undefined ? S.beltAnimT : S.t;
  const step = 28;
  const shift = reduceMotion ? 0 : ((bt * 40) % step);
  g2.fillStyle = '#B9BDC3';
  const cy = by + bh / 2;
  for (let cx0 = bx0 - step + shift; cx0 < bx0 + bw + step; cx0 += step) {
    g2.beginPath();
    g2.moveTo(cx0 - 5, cy - 5);
    g2.lineTo(cx0 + 1, cy - 5);
    g2.lineTo(cx0 + 6, cy);
    g2.lineTo(cx0 + 1, cy + 5);
    g2.lineTo(cx0 - 5, cy + 5);
    g2.lineTo(cx0, cy);
    g2.closePath();
    g2.fill();
  }
  g2.restore();
}

function drawSorter(g2, S, f, live) {
  const cy = chuteY(f);
  const fl = S.machFlash[f], ok = S.machOk[f];
  const hot = fl > 0;
  const T = cy - MACH_H / 2;

  g2.save();
  if (hot) {
    g2.fillStyle = ok ? 'rgba(43,127,217,.94)' : 'rgba(229,28,35,.94)';
    g2.strokeStyle = '#FFFFFF'; g2.lineWidth = 2.4;
    g2.beginPath(); g2.roundRect(MACH_L, T, MACH_W, MACH_H, 9); g2.fill(); g2.stroke();
  }
  drawWrapped(g2, MACH_CX, cy, 0.5, f);

  g2.lineCap = 'round'; g2.lineJoin = 'round'; g2.lineWidth = 2.6;
  g2.strokeStyle = (hot && ok) ? '#FFFFFF' : 'rgba(255,255,255,.75)';
  g2.beginPath();
  g2.moveTo(MACH_R + 6, cy - 5); g2.lineTo(MACH_R + 12, cy); g2.lineTo(MACH_R + 6, cy + 5);
  g2.stroke();
  g2.strokeStyle = (hot && !ok) ? '#FFFFFF' : 'rgba(229,28,35,.6)';
  g2.beginPath();
  g2.moveTo(MACH_CX - 5, T + MACH_H + 5); g2.lineTo(MACH_CX, T + MACH_H + 11);
  g2.lineTo(MACH_CX + 5, T + MACH_H + 5);
  g2.stroke();

  if (!live) {
    g2.fillStyle = 'rgba(185,189,195,.72)';
    g2.fillRect(MACH_L - 20, T - 8, 128, MACH_H + 16);
  }
  g2.restore();
}

const FIT_CACHE = new Map();
function drawFitText(g2, txt, x, y, maxW, baseSize, minSize = 9) {
  const mw = Math.round(maxW);
  const key = txt + '|' + mw + '|' + baseSize + '|' + minSize;
  let entry = FIT_CACHE.get(key);
  if (!entry) {
    let sz = baseSize;
    let font = 'bold ' + sz + "px 'Google Sans',sans-serif";
    g2.font = font;
    while (sz > minSize && g2.measureText(txt).width > mw) {
      sz -= 0.5;
      font = 'bold ' + sz + "px 'Google Sans',sans-serif";
      g2.font = font;
    }
    const clamp = g2.measureText(txt).width > mw;
    entry = { font, clamp };
    FIT_CACHE.set(key, entry);
  } else {
    g2.font = entry.font;
  }
  if (entry.clamp) g2.fillText(txt, x, y, mw);
  else g2.fillText(txt, x, y);
}

const WRAP_CACHE = new Map();
function wrapSingleLine(g2, txt, maxW) {
  if (!txt) return [];
  if (g2.measureText(txt).width <= maxW) {
    return [txt];
  }
  const words = txt.split(' ');
  let bestIdx = -1, bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(' '), l2 = words.slice(i).join(' ');
    const w1 = g2.measureText(l1).width, w2 = g2.measureText(l2).width;
    if (w1 <= maxW && w2 <= maxW && Math.abs(w1 - w2) < bestDiff) {
      bestDiff = Math.abs(w1 - w2); bestIdx = i;
    }
  }
  if (bestIdx > 0) {
    return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
  }
  const lines = []; let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (cur && g2.measureText(next).width > maxW) { lines.push(cur); cur = w; }
    else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

function wrapText(g2, txt, maxW) {
  if (!txt) return [];
  const key = g2.font + '|' + maxW + '|' + txt;
  const cached = WRAP_CACHE.get(key);
  if (cached) return cached;
  const res = [];
  for (const part of String(txt).split('\n')) {
    for (const ln of wrapSingleLine(g2, part.trim(), maxW)) {
      if (ln) res.push(ln);
    }
  }
  WRAP_CACHE.set(key, res);
  return res;
}

function getGuideTargets(S) {
  let beltFloor = -1;
  let beltFloors = [];
  let chuteFloor = -1;
  let chuteFloors = [];
  let beltGift = null;
  let beltGifts = [];

  // Bouncing arrows and highlights for tutorial catch (belt) and drop (chute)
  if (S.tut === 2) {
    const bag = (S.elf && S.elf.bag) || [];
    chuteFloors = Array.from(new Set(bag.map(g => g.cat)));
    chuteFloor = chuteFloors.length ? chuteFloors[0] : -1;
    if (bag.length < (S.carryCap || 2)) {
      beltGifts = S.gifts.filter(g => g.tutGift && (g.state === 'belt' || g.state === 'teeter'));
      beltFloors = Array.from(new Set(beltGifts.map(g => g.belt)));
      beltGift = beltGifts[0] || null;
      beltFloor = beltFloors.length ? beltFloors[0] : -1;
    }
  }

  return { beltFloor, beltFloors, chuteFloor, chuteFloors, beltGift, beltGifts };
}

const CHUTE_FUNNEL_DARK = ['#028899', '#D9B826', '#CC2222', '#5200BF', '#237A3F'];

function drawChuteFunnel(g2, cyy, mainColor, darkColor, highlightColor, highlightAlpha = 1) {
  const topY = cyy - CHUTE_BH / 2;
  const botY = cyy + CHUTE_BH / 2;
  const leftX = CHUTE_BX;
  const plateR = CHUTE_BX + 172;
  const coneR = CHUTE_BX + CHUTE_BW;

  // Optional flat highlight halo behind the chute (no outlines)
  if (highlightColor) {
    g2.save();
    g2.globalAlpha = highlightAlpha;
    g2.fillStyle = highlightColor;
    g2.beginPath();
    g2.moveTo(leftX - 10, topY - 8);
    g2.lineTo(plateR + 4, topY - 8);
    g2.lineTo(coneR + 8, cyy - 15);
    g2.lineTo(coneR + 8, cyy + 15);
    g2.lineTo(plateR + 4, botY + 5);
    g2.lineTo(leftX - 6, botY + 5);
    g2.closePath();
    g2.fill();
    g2.restore();
  }

  // 1. Horizontal pipe neck leading into the wrapping machine
  g2.fillStyle = '#565D63';
  g2.fillRect(coneR - 10, cyy - 12, 30, 24);
  g2.fillStyle = '#74797E';
  g2.fillRect(coneR - 10, cyy - 12, 30, 17);
  g2.fillStyle = '#41474C';
  g2.fillRect(coneR + 8, cyy - 15, 7, 30);

  // 2. Top & left flared funnel hopper opening (dark interior where toys drop in)
  g2.fillStyle = darkColor;
  g2.beginPath();
  g2.moveTo(leftX - 6, topY - 5);
  g2.lineTo(plateR + 2, topY - 5);
  g2.lineTo(plateR, topY + 4);
  g2.lineTo(leftX, botY);
  g2.lineTo(leftX - 6, botY - 4);
  g2.closePath();
  g2.fill();

  g2.fillStyle = '#1E293B';
  g2.beginPath();
  g2.moveTo(leftX - 2, topY - 2);
  g2.lineTo(plateR - 4, topY - 2);
  g2.lineTo(plateR - 10, topY + 5);
  g2.lineTo(leftX + 6, topY + 5);
  g2.lineTo(leftX + 6, botY - 6);
  g2.lineTo(leftX - 2, botY - 9);
  g2.closePath();
  g2.fill();

  // 3. Funnel cone on the right tapering into the pipe to the wrapping machine
  g2.fillStyle = darkColor;
  g2.beginPath();
  g2.moveTo(plateR - 2, topY + 3);
  g2.lineTo(coneR, cyy - 11);
  g2.lineTo(coneR, cyy + 11);
  g2.lineTo(plateR - 2, botY);
  g2.closePath();
  g2.fill();

  // 4. Flat label plate on the front of the funnel (flat colors, no outlines)
  g2.fillStyle = mainColor;
  g2.beginPath();
  g2.roundRect(leftX + 4, topY + 3, plateR - leftX - 4, CHUTE_BH - 3, 6);
  g2.fill();
}

function drawWorkshop(g2, S, floors) {
  if (S.snowDepth > 0.01) {
    g2.save();
    g2.strokeStyle = '#FFFFFF'; g2.lineWidth = 8 + S.snowDepth * 15;
    g2.lineJoin = 'round'; g2.lineCap = 'round';
    g2.beginPath();
    g2.moveTo(BUILD_X0 - 22, feetY(4) - FLOOR_H);
    g2.lineTo((BUILD_X0 + BUILD_X1) / 2, feetY(4) - FLOOR_H - 48);
    g2.lineTo(BUILD_X1 + 22, feetY(4) - FLOOR_H);
    g2.stroke(); g2.restore();
  }

  const bag = S.elf.bag || (S.elf.carrying ? [S.elf.carrying] : []);
  const carrying = bag.length > 0;
  const canCarryMore = bag.length < (S.carryCap || 2);
  const guide = getGuideTargets(S);

  for (let f = 0; f < 5; f++) {
    const y = feetY(f), open = f < floors;

    if (!open) {
      g2.fillStyle = 'rgba(185,189,195,.58)';
      g2.fillRect(BUILD_X0 + 2, y - FLOOR_H + 2, BUILD_X1 - BUILD_X0 - 4, FLOOR_H - 4);
      const cyy = chuteY(f);
      const lby = cyy - CHUTE_BH / 2;
      drawChuteFunnel(g2, cyy, '#ECEFF1', '#90A4AE', null, 1);
      drawPadlock(g2, CHUTE_BX + 90, lby + CHUTE_BH / 2, 1.25);
      continue;
    }

    const beltSel = S.cmd && S.cmd.type === 'belt' && S.cmd.floor === f;
    const beltQ = S.queue && S.queue.type === 'belt' && S.queue.floor === f;
    const tutBeltGlow = guide.beltFloor === f || (guide.beltFloors && guide.beltFloors.includes(f));
    const liveHere = canCarryMore && S.gifts.some(g => g.belt === f && !g.isSnowball && !g.tutWatch &&
      (g.state === 'belt' || g.state === 'teeter' || g.state === 'falling'));
    if (beltSel || tutBeltGlow || S.beltPulse[f] > 0) {
      g2.fillStyle = tutBeltGlow ? 'rgba(253,224,71,.24)' : (beltSel ? 'rgba(43,127,217,.16)' : 'rgba(42,157,92,.16)');
      g2.beginPath(); g2.roundRect(BUILD_X0 + 6, y - FLOOR_H + 6, TAP_SPLIT - BUILD_X0 - 14, FLOOR_H - 12, 10);
      g2.fill();
    }
    if (beltSel || tutBeltGlow || (liveHere && canCarryMore)) {
      g2.strokeStyle = tutBeltGlow ? '#FDE047' : (beltSel ? '#3399FF'
        : 'rgba(43,127,217,' + (reduceMotion ? 0.55 : (0.32 + 0.38 * Math.abs(Math.sin(S.t * 3.5)))) + ')');
      g2.lineWidth = (beltSel || tutBeltGlow) ? 3.2 : 2.4;
      g2.beginPath(); g2.roundRect(BUILD_X0 + 6, y - FLOOR_H + 6, TAP_SPLIT - BUILD_X0 - 14, FLOOR_H - 12, 10);
      g2.stroke();
    }
    if (beltQ) {
      g2.strokeStyle = '#32A658'; g2.lineWidth = 2.6; g2.setLineDash([8, 6]);
      g2.beginPath(); g2.roundRect(BUILD_X0 + 4, y - FLOOR_H + 4, TAP_SPLIT - BUILD_X0 - 10, FLOOR_H - 8, 12);
      g2.stroke(); g2.setLineDash([]);
    }

    drawFloorBelt(g2, S, f);

    const liveDrop = S.gifts.some(g => g.belt === f && !g.isSnowball && !g.tutWatch && (g.state === 'teeter' || g.state === 'falling'));
    if (liveDrop) {
      g2.strokeStyle = '#1B69C1';
      g2.lineWidth = 2.6;
      g2.setLineDash([6, 5]);
      g2.strokeRect(DROP_X0, y - 56, DROP_X1 - DROP_X0, 56);
      g2.setLineDash([]);
    }

    const sel = S.cmd && S.cmd.type === 'chute' && S.cmd.floor === f;
    const tutChuteGlow = guide.chuteFloor === f || (guide.chuteFloors && guide.chuteFloors.includes(f));
    const match = tutChuteGlow || (carrying && bag.some(g => g.cat === f));
    const hi = sel || match;
    const q = S.queue && S.queue.type === 'chute' && S.queue.floor === f;
    const cyy = chuteY(f), by2 = cyy - CHUTE_BH / 2;
    const cat = CATS[f], pulse = S.floorPulse[f];
    const popT = S.catPop ? S.catPop[f] : 0;
    const popDur = S.tut ? 1.4 : 2.6;
    const popElapsed = Math.max(0, popDur - popT);
    const blink = !reduceMotion && popT > 0 && Math.sin(popElapsed * Math.PI * 3.5) > 0;

    let hiColor = null;
    let hiAlpha = 1;
    if (popT > 0) {
      hiColor = (reduceMotion || blink) ? '#FFE14D' : '#FFFFFF';
    } else if (tutChuteGlow) {
      hiColor = '#FDE047';
      hiAlpha = reduceMotion ? 0.9 : (0.55 + 0.45 * Math.abs(Math.sin(S.t * 5)));
    } else if (q) {
      hiColor = '#32A658';
    } else if (match) {
      hiColor = '#FFFFFF';
      hiAlpha = reduceMotion ? 0.85 : (0.55 + 0.45 * Math.abs(Math.sin(S.t * 3.5)));
    } else if (hi || pulse > 0) {
      hiColor = '#FFFFFF';
    }

    drawChuteFunnel(g2, cyy, cat.color, CHUTE_FUNNEL_DARK[f], hiColor, hiAlpha);

    if (hi || pulse > 0 || popT > 0) {
      g2.fillStyle = (popT > 0 || tutChuteGlow)
        ? (reduceMotion ? 'rgba(255,225,77,.35)' : ((blink || tutChuteGlow) ? 'rgba(255,225,77,.35)' : 'rgba(255,255,255,.38)'))
        : (hi ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.34)');
      g2.beginPath();
      g2.roundRect(CHUTE_BX + 4, by2 + 3, 168, CHUTE_BH - 3, 6);
      g2.fill();
    }

    g2.save(); g2.globalAlpha = 1;
    const iconY = by2 + CHUTE_BH / 2 + 1;
    if (S.catDual && S.catDual[f]) {
      const prog = (popT > 0 && !reduceMotion) ? Math.min(1, popElapsed / 1.4) : 1;
      const slide = Math.min(1, prog / 0.28);
      const ease = 1 - Math.pow(1 - slide, 3);
      const x0 = CHUTE_BX + 30 - 9 * ease;
      const s0 = 0.90 - 0.12 * ease;
      const x1 = CHUTE_BX + 30 + 24 * ease;
      const s1 = prog < 0.24 ? (0.2 + (prog / 0.24) * 0.88)
        : prog < 0.65 ? (0.78 + 0.30 * Math.abs(Math.cos((prog - 0.24) / 0.41 * Math.PI))) : 0.78;
      drawIconBadge(g2, f, x0, iconY, s0, 0);
      if (popT > 0) {
        g2.fillStyle = (reduceMotion || blink) ? '#FFE14D' : '#FFFFFF';
        g2.beginPath(); g2.arc(x1, iconY, (GIFT_R + 6) * s1, 0, 7); g2.fill();
      }
      drawIconBadge(g2, f, x1, iconY, s1, 1);
      g2.restore();
      g2.fillStyle = cat.ink; g2.textAlign = 'left';
      drawFitText(g2, CAT_UPPER[f], CHUTE_BX + 58 + 16 * ease, cyy + 6, 114 - 16 * ease, 14, 9);
    } else {
      drawIconBadge(g2, f, CHUTE_BX + 30, iconY, 0.9, 0);
      g2.restore();
      g2.fillStyle = cat.ink; g2.textAlign = 'left';
      drawFitText(g2, CAT_UPPER[f], CHUTE_BX + 58, cyy + 6, 114, 14, 9);
    }
  }
}

function drawSleighAndReindeer(g2, S, giftsCount, dx, dy, rot, alpha, hasStar = true) {
  if (alpha <= 0.001) return;
  const SK = 1.1, sw = PROPS.sleigh.w * SK, sh = PROPS.sleigh.h * SK;
  const sx = SLEIGH_X - sw / 2, sy = SLEIGH_Y + 36 - sh;
  g2.save();
  g2.globalAlpha = Math.min(1, Math.max(0, alpha));
  g2.translate(SLEIGH_X + dx, SLEIGH_Y + dy);
  if (rot) g2.rotate(rot);
  g2.translate(-SLEIGH_X, -SLEIGH_Y);
  const nGifts = Math.min(giftsCount || 0, 12);
  for (let i = 0; i < nGifts; i++) {
    drawWrapped(g2, SLEIGH_X - 22 + (i % 4) * 20, SLEIGH_Y - 12 - Math.floor(i / 4) * 14, 0.38, i);
  }
  if (PROPS.sleigh.img.complete) g2.drawImage(PROPS.sleigh.img, sx, sy, sw, sh);
  // Sleigh star badge (earned if wave has 0 misses)
  g2.save();
  g2.font = "bold 20px 'Google Sans',sans-serif";
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  if (hasStar) {
    g2.strokeStyle = '#92400E';
    g2.lineWidth = 3.5;
    g2.strokeText('★', SLEIGH_X + 34, SLEIGH_Y - 10);
    g2.fillStyle = '#FFE14D';
    g2.fillText('★', SLEIGH_X + 34, SLEIGH_Y - 10);
  } else {
    g2.strokeStyle = 'rgba(15,23,42,.6)';
    g2.lineWidth = 3;
    g2.strokeText('☆', SLEIGH_X + 34, SLEIGH_Y - 10);
    g2.fillStyle = 'rgba(255,255,255,.55)';
    g2.fillText('☆', SLEIGH_X + 34, SLEIGH_Y - 10);
  }
  g2.restore();
  drawReindeer(g2, S);
  g2.restore();
}

function drawLines(g2, S, floors, sleighTargetVal) {
  g2.lineCap = 'round'; g2.lineJoin = 'round';
  for (let f = 4; f >= 0; f--) drawSorter(g2, S, f, f < floors);

  drawDrift(g2, BIN_X - 37, BIN_X + 37, BIN_Y - 18, S.snowDepth * 0.85, false);
  if (S.binPulse && S.binPulse > 0) {
    g2.save();
    const bp = reduceMotion ? 0.8 : (0.5 + 0.5 * Math.abs(Math.sin(S.t * 10)));
    g2.fillStyle = 'rgba(253,224,71,' + (0.28 * bp) + ')';
    g2.strokeStyle = '#FDE047';
    g2.lineWidth = 3.5;
    g2.beginPath();
    g2.roundRect(BIN_X - 48, BIN_Y - 46, 96, 80, 14);
    g2.fill();
    g2.stroke();
    g2.restore();
  }
  g2.strokeStyle = '#FFFFFF'; g2.lineWidth = 2.6; g2.lineCap = 'round';
  g2.beginPath(); g2.moveTo(BIN_X - 9, BIN_Y + 2); g2.lineTo(BIN_X, BIN_Y - 7);
  g2.lineTo(BIN_X + 9, BIN_Y + 2); g2.stroke();
  g2.beginPath(); g2.moveTo(BIN_X, BIN_Y - 7); g2.lineTo(BIN_X, BIN_Y + 9); g2.stroke();

  const draining = S.relaxT > 0 && (S.recycleDrainFrom || 0) > 0 && (S.recycleDrainDur || 0) > 0;
  const drainVal = draining
    ? S.recycleDrainFrom * Math.max(0, (S.relaxT - 0.35) / Math.max(0.5, S.recycleDrainDur - 0.35))
    : S.recycled;
  const frac = Math.min(1, Math.max(0, drainVal / TUNE.recycleLimit));
  const fw = 84, fh = 9, fx = BIN_X - fw / 2, fy = BIN_Y - 38;
  const bShake = (S.binShake && S.binShake > 0 && !reduceMotion) ? S.binShake : 0;
  const bxOff = bShake > 0 ? Math.sin(S.t * 48) * 5.5 * bShake : 0;
  const byOff = bShake > 0 ? Math.cos(S.t * 36) * 2.5 * bShake : 0;
  g2.save();
  if (bShake > 0) g2.translate(bxOff, byOff);
  g2.fillStyle = 'rgba(255,255,255,.9)'; g2.beginPath(); g2.roundRect(fx, fy, fw, fh, 5); g2.fill();
  if (drainVal > 0.02) {
    const fillW = Math.max(4, fw * frac);
    g2.fillStyle = draining
      ? '#38BDF8'
      : ((S.binPulse && S.binPulse > 0) ? '#FF3333' : (frac > 0.75 ? '#FF3333' : frac > 0.5 ? '#FF7733' : '#32A658'));
    g2.beginPath(); g2.roundRect(fx, fy, fillW, fh, 5); g2.fill();
    if (draining || bShake > 0 || (S.binPulse && S.binPulse > 0)) {
      g2.strokeStyle = draining ? '#BAE6FD' : '#FDE047'; g2.lineWidth = 2;
      g2.beginPath(); g2.roundRect(fx - 1, fy - 1, fillW + 2, fh + 2, 5); g2.stroke();
    }
  }
  g2.font = (bShake > 0 ? "bold 14px 'Google Sans',sans-serif" : "bold 13px 'Google Sans',sans-serif");
  g2.textAlign = 'center';
  g2.strokeStyle = 'rgba(15,23,42,.75)'; g2.lineWidth = 3;
  g2.strokeText(S.recycled + ' / ' + TUNE.recycleLimit, BIN_X, BIN_Y + 22);
  g2.fillStyle = draining ? '#BAE6FD' : ((bShake > 0 || (S.binPulse && S.binPulse > 0)) ? '#FDE047' : '#FFFFFF');
  g2.fillText(S.recycled + ' / ' + TUNE.recycleLimit, BIN_X, BIN_Y + 22);
  g2.restore();

  const curWaveHasStar = (S.waveRecycled || 0) === 0;
  if (S.sleighFlyT > 0) {
    const flyDur = S.sleighFlyDur || TUNE.sleighFlyTime || TUNE.relaxTime || 1.5;
    const prog = Math.min(1, Math.max(0, 1 - S.sleighFlyT / flyDur));
    const depStar = S.lastSleighStar !== undefined ? S.lastSleighStar : true;
    if (reduceMotion) {
      if (prog < 0.5) {
        drawSleighAndReindeer(g2, S, S.sleighFlyGifts || 10, 0, 0, 0, 1 - prog * 2, depStar);
      } else {
        drawSleighAndReindeer(g2, S, S.inSleigh, 0, 0, 0, (prog - 0.5) * 2, curWaveHasStar);
      }
    } else if (prog < 0.52) {
      const p1 = prog / 0.52;
      const e1 = p1 * p1;
      const dx = e1 * 340;
      const dy = -e1 * 260;
      const rot = -0.16 * Math.sin(p1 * Math.PI * 0.5);
      const alpha = p1 > 0.82 ? (1 - p1) / 0.18 : 1;
      drawSleighAndReindeer(g2, S, S.sleighFlyGifts || 10, dx, dy, rot, alpha, depStar);
    } else {
      const p2 = (prog - 0.52) / 0.48;
      const rem = Math.pow(1 - p2, 3);
      const dx = rem * 260;
      const dy = -rem * 80;
      const rot = -0.08 * rem;
      const alpha = Math.min(1, p2 / 0.22);
      drawSleighAndReindeer(g2, S, S.inSleigh, dx, dy, rot, alpha, curWaveHasStar);
    }
  } else {
    drawSleighAndReindeer(g2, S, S.inSleigh, 0, 0, 0, 1, curWaveHasStar);
  }

  // Sleigh counter showing "Sleigh X of 8" and gifts in sleigh
  const sleighNum = Math.min(SLEIGHS.length, (S.sleighsDone || 0) + 1);
  g2.fillStyle = 'rgba(255,255,255,.96)'; g2.strokeStyle = '#D92626';
  g2.lineWidth = 1.8;
  g2.beginPath(); g2.roundRect(SLEIGH_X - 48, SLEIGH_Y - 2, 96, 32, 10);
  g2.fill(); g2.stroke();
  g2.textAlign = 'center';
  g2.fillStyle = '#B91C1C';
  g2.font = "bold 10px 'Google Sans',sans-serif";
  g2.fillText(msgSleighCounter(sleighNum, SLEIGHS.length), SLEIGH_X, SLEIGH_Y + 9);
  g2.fillStyle = '#1D1D1D';
  g2.font = "bold 13px 'Google Sans',sans-serif";
  g2.fillText(S.inSleigh + ' / ' + sleighTargetVal, SLEIGH_X, SLEIGH_Y + 23);

  // 8-sleigh stars strip under the sleigh counter
  if (S.waveStars && S.waveStars.length) {
    g2.save();
    g2.font = "bold 12px 'Google Sans',sans-serif";
    g2.textAlign = 'center';
    const nStars = S.waveStars.length;
    const stepX = 12;
    const startX = SLEIGH_X - ((nStars - 1) * stepX) / 2;
    for (let i = 0; i < nStars; i++) {
      const sx0 = startX + i * stepX;
      const sy0 = SLEIGH_Y + 42;
      const done = i < S.sleighsDone;
      const earned = !!S.waveStars[i];
      g2.strokeStyle = 'rgba(15,23,42,.75)';
      g2.lineWidth = 2.5;
      const ch = (done && earned) ? '★' : '☆';
      g2.strokeText(ch, sx0, sy0);
      g2.fillStyle = (done && earned) ? '#FFE14D' : (done ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.35)');
      g2.fillText(ch, sx0, sy0);
    }
    g2.restore();
  }

  const m = Math.min(1 + Math.floor(S.combo / TUNE.comboStep), TUNE.comboMax);
  if (m > 1) {
    g2.fillStyle = 'rgba(255,255,255,.96)'; g2.strokeStyle = '#E7AD03';
    g2.lineWidth = 1.8;
    g2.beginPath(); g2.roundRect(SLEIGH_X - 25, SLEIGH_Y + 48, 50, 18, 9);
    g2.fill(); g2.stroke();
    g2.fillStyle = '#E7AD03'; g2.font = "bold 12px 'Google Sans',sans-serif";
    g2.fillText('✨ x' + m, SLEIGH_X, SLEIGH_Y + 61);
  }
  g2.textAlign = 'left';
}

function drawSnow(g2, S) {
  if (S.snowAmt < 0.01) return;
  g2.save();
  g2.fillStyle = '#FFFFFF';
  const maxFall = SNOW[SNOW.length - 1] ? SNOW[SNOW.length - 1].fall : 2.20;
  const norm = Math.min(1, S.snowAmt / maxFall);
  const n = Math.min(S.snow.length, Math.max(14, Math.round(S.snow.length * (0.12 + 0.88 * norm))));
  const snowCoverWave = (TUNE && TUNE.snowBigFlakesFromWave) || SNOW_BIG_FLAKES_FROM_WAVE || 5;
  const bigFlakesOn = ((S.sleighsDone || 0) + 1) >= snowCoverWave;
  const giftArea = Math.PI * GIFT_R * GIFT_R;
  const maxCoverArea = bigFlakesOn ? giftArea * (SNOW_MAX_GIFT_COVER || 0.32) : 0;
  const visGifts = [];
  if (S.gifts) {
    for (const g of S.gifts) {
      if (g.state === 'done' || g.state === 'fading') continue;
      visGifts.push({ x: g.x, y: g.y, cover: 0 });
    }
  }
  for (let i = 0; i < n; i++) {
    const s = S.snow[i];
    let r = (bigFlakesOn && s.large) ? (s.bigR || s.r * 1.8) : (s.baseR || s.r);
    let blocked = false;
    for (let gi = 0; gi < visGifts.length; gi++) {
      const vg = visGifts[gi];
      const dx = s.x - vg.x;
      const dy = s.y - vg.y;
      if (dx * dx + dy * dy < (GIFT_R + r) * (GIFT_R + r)) {
        const flakeArea = Math.PI * r * r;
        if (vg.cover + flakeArea > maxCoverArea) {
          const remArea = maxCoverArea - vg.cover;
          if (remArea >= Math.PI * 1.2 * 1.2) {
            r = Math.min(r, Math.sqrt(remArea / Math.PI));
          } else {
            blocked = true;
            break;
          }
        }
      }
    }
    if (blocked) continue;
    const usedArea = Math.PI * r * r;
    for (let gi = 0; gi < visGifts.length; gi++) {
      const vg = visGifts[gi];
      const dx = s.x - vg.x;
      const dy = s.y - vg.y;
      if (dx * dx + dy * dy < (GIFT_R + r) * (GIFT_R + r)) {
        vg.cover += usedArea;
      }
    }
    g2.globalAlpha = Math.min(0.92, s.a * (0.50 + norm * 0.42));
    g2.beginPath();
    g2.arc(s.x, s.y, r, 0, 7);
    g2.fill();
  }
  g2.restore();
}

function drawWind(g2, S, g) {
  if (g.state === 'belt' && g.x < 18) return;
  const k = 1 - Math.abs(S.gustT / GUST.dur - 0.5) * 2;
  const mul = g.gustMul || S.gustMul || GUST.beltMul;
  const strength = Math.max(0.55, Math.min(1.30, (mul - 1.15) / 0.95));
  g2.save(); g2.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const off = (i - 1) * 9;
    const ph = (S.t * 2.4 + i * 0.41) % 1;
    const taper = 1 - Math.abs(off) / 22;
    const len = (14 + 28 * taper) * strength * (0.65 + 0.35 * Math.sin(S.t * 9 + i));
    const x = g.x - 18 - ph * 18;
    g2.globalAlpha = 0.8 * k * strength * taper * (1 - ph * 0.55);
    g2.strokeStyle = i === 1 ? '#FFFFFF' : '#C1E8ED';
    g2.lineWidth = (1.4 + 1.4 * taper) * Math.min(1.15, 0.75 + 0.35 * strength);
    g2.beginPath();
    g2.moveTo(x - len, g.y + off);
    g2.lineTo(x, g.y + off * 0.75);
    g2.stroke();
  }
  g2.restore();
}

function drawGust(g2, S) {
  if ((S.gustT <= 0 && S.gustWarnT <= 0) || reduceMotion) return;
  g2.save();
  g2.lineCap = 'round';
  const mul = S.gustMul || GUST.beltMul;
  const strength = Math.max(0.55, Math.min(1.30, (mul - 1.15) / 0.95));

  // 1s before each gust: snow streaks sweeping in from the left as a warning
  if (S.gustWarnT > 0 && S.gustT <= 0) {
    const warnDur = GUST.warnTime || 1.0;
    const prog = Math.min(1, Math.max(0, 1 - S.gustWarnT / warnDur));
    const sweepRight = viewX0 + (TEETER_X + 90 - viewX0) * (0.35 + 0.65 * prog);
    const kWarn = Math.sin(prog * Math.PI);
    const nWarn = Math.round(10 + 8 * strength);
    for (let i = 0; i < nWarn; i++) {
      const y = (i * 139) % (H - 30) + 15;
      const len = (44 + (i % 4) * 28) * strength;
      const x = viewX0 - 60 + ((S.t * 620 + i * 97) % Math.max(180, sweepRight - viewX0 + 80));
      if (x > sweepRight) continue;
      g2.globalAlpha = (0.35 + 0.50 * kWarn) * Math.min(1, 0.7 + 0.3 * strength) * Math.max(0.2, 1 - (sweepRight - x) / 320);
      g2.strokeStyle = i % 2 === 0 ? '#FFFFFF' : '#BAE6FD';
      g2.lineWidth = 2.0 + (i % 2) * 1.0;
      g2.beginPath();
      g2.moveTo(x - len, y - 2);
      g2.lineTo(x, y + 2);
      g2.stroke();
    }
    g2.restore();
    return;
  }

  const front = gustFront(S);
  const k = Math.min(1, S.gustT / (GUST.dur * 0.35));
  const nStreaks = Math.round(12 + 10 * strength);
  for (let i = 0; i < nStreaks; i++) {
    const y = (i * 149) % (H - 20) + 10;
    const len = (64 + (i % 4) * 38) * strength;
    const x = ((S.t * 820 + i * 137) % (W + 520)) - 260;
    if (x > front) continue;
    const near = Math.max(0, 1 - (front - x) / 420);
    g2.globalAlpha = 0.82 * k * Math.min(1, 0.65 + 0.35 * strength) * (0.25 + near * 0.75);
    g2.strokeStyle = i % 3 ? '#C1E8ED' : '#FFFFFF';
    g2.lineWidth = 2.0 + (i % 2) * 1.2;
    g2.beginPath(); g2.moveTo(x - len, y); g2.lineTo(x, y + 2); g2.stroke();
  }
  g2.globalAlpha = 0.08 * k * strength; g2.fillStyle = '#BFDBFE';
  g2.fillRect(viewX0 - 40, viewY0 - 40, (viewX1 - viewX0) + 80, (viewY1 - viewY0) + 80);
  g2.restore();
}

function pxs(g2, x, y, w, h, c) {
  g2.fillStyle = c;
  g2.fillRect(Math.round(x) * PXS, Math.round(y) * PXS, Math.round(w) * PXS, Math.round(h) * PXS);
}

function sprite(g2, grid, ox, oy, z) {
  for (let j = 0; j < grid.length; j++) {
    const row = grid[j];
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch !== '.') pxs(g2, ox + i * z, oy + j * z, z, z, PXC[ch]);
    }
  }
}

function drawTakeoff(g2, S, t) {
  const tx0 = viewX0 - 40, ty0 = viewY0 - 40, tw = (viewX1 - viewX0) + 80, th = (viewY1 - viewY0) + 80;
  g2.fillStyle = '#3A068D'; g2.fillRect(tx0, ty0, tw, th);
  g2.fillStyle = '#4802B8'; g2.fillRect(tx0, 380, tw, 150);
  g2.fillStyle = '#2A56AD'; g2.fillRect(tx0, 530, tw, Math.max(170, viewY1 + 40 - 530));

  for (let i = 0; i < 150; i++) {
    const x = (i * 47 + 13) % CWS, y = (i * 29 + 7) % 150;
    if (i % 7 === 0) {
      const twk = Math.sin(t * 3 + i) > 0.2;
      if (!twk) continue;
      pxs(g2, x, y, 1, 1, '#FFFFFF');
    } else pxs(g2, x, y, 1, 1, i % 4 ? '#FFFFFF' : '#9FCEFF');
  }

  for (let dy = -MOON_R; dy <= MOON_R; dy++) {
    const w = Math.floor(Math.sqrt(MOON_R * MOON_R - dy * dy));
    pxs(g2, MOON_X - w, MOON_Y + dy, 2 * w, 1, '#FFF8BD');
  }
  pxs(g2, MOON_X - 6, MOON_Y - 5, 4, 3, '#F9D231');
  pxs(g2, MOON_X + 3, MOON_Y + 4, 3, 2, '#F9D231');
  pxs(g2, MOON_X + 1, MOON_Y - 8, 2, 2, '#F9D231');
  const SPK = [[-19,-11],[17,-14],[21,7],[-16,10],[2,-20],[-6,19]];
  for (let i = 0; i < SPK.length; i++) {
    const ph = Math.sin(t * 2.4 + i * 1.7);
    if (ph < 0.1) continue;
    const arm = 1 + Math.round(ph * 2.4);
    const sx = MOON_X + SPK[i][0], sy = MOON_Y + SPK[i][1];
    const c = i % 2 ? '#FFFFFF' : '#FFF8BD';
    pxs(g2, sx - arm, sy, arm * 2 + 1, 1, c);
    pxs(g2, sx, sy - arm, 1, arm * 2 + 1, c);
  }

  for (let i = 0; i < CITY_FAR.length; i++) {
    const b = CITY_FAR[i];
    pxs(g2, b[0], GYS - b[2], b[1], b[2], '#4802B8');
    pxs(g2, b[0], GYS - b[2], b[1], 1, '#7A037E');
  }
  for (let i = 0; i < CITY.length; i++) {
    const x = CITY[i][0], w = CITY[i][1], h = CITY[i][2], col = CITY[i][3];
    const y = GYS - h;
    pxs(g2, x, y, w, h, col);
    pxs(g2, x, y, w, 2, '#FFFFFF');
    for (let ry = y + 5; ry < GYS - 4; ry += 7) {
      for (let rx = x + 3; rx < x + w - 3; rx += 6) {
        const lit = ((rx * 7 + ry * 13 + i) % 5) !== 0;
        pxs(g2, rx, ry, 2, 2, lit ? '#FFE14D' : '#4802B8');
      }
    }
  }
  pxs(g2, 48, GYS - 72, 4, 10, '#B71C1C'); pxs(g2, 49, GYS - 76, 2, 4, '#FFE14D');
  pxs(g2, 130, GYS - 74, 6, 8, '#048490'); pxs(g2, 132, GYS - 78, 2, 4, '#FF3333');

  g2.fillStyle = '#FFFFFF'; g2.fillRect(tx0, GYS * PXS, tw, Math.max((CHS - GYS) * PXS, viewY1 + 40 - GYS * PXS));
  g2.fillStyle = '#C1E8ED'; g2.fillRect(tx0, GYS * PXS, tw, PXS);
  const PINES = [[10,9],[40,6],[74,10],[112,7],[150,11],[188,6],[222,9],[258,7],[288,10]];
  for (let i = 0; i < PINES.length; i++) {
    const tx = PINES[i][0], th = PINES[i][1];
    for (let r = 0; r < th; r++) pxs(g2, tx - r, GYS + 4 + r, 1 + r * 2, 1, '#0A7749');
    pxs(g2, tx, GYS + 4 + th, 1, 3, '#584539');
  }
  for (let i = 0; i < 7; i++) {
    const mx = 4 + i * 44;
    pxs(g2, mx, CHS - 10, 30, 10, '#FFFFFF');
    pxs(g2, mx + 4, CHS - 12, 22, 2, '#FFFFFF');
  }

  if (!reduceMotion) {
    for (let i = 0; i < 130; i++) {
      const sp = 1 + (i % 3) * 0.5;
      const x = Math.floor((i * 53 + 11 + t * 4 * sp) % CWS);
      const y = Math.floor((i * 37 + 19 + t * 26 * sp) % CHS);
      pxs(g2, x, y, 1, 1, i % 5 ? '#FFFFFF' : '#9FCEFF');
    }
  }

  const k = Math.min(t / 2.4, 1);
  const p = takeoffPath(k);
  for (let i = 1; i < 30; i++) {
    const q = takeoffPath(k - i * 0.028);
    if (q.x <= 6) break;
    pxs(g2, q.x - 2, q.y + 30 + Math.round(Math.sin(i * 0.6 + t * 4) * 3), 1, 1,
      i % 3 ? '#FFE14D' : '#FFFFFF');
  }
  const sx = p.x * PXS + 36;
  const sy = p.y * PXS + 36;
  g2.save();
  g2.translate(sx, sy);
  g2.scale(0.82, 0.82);
  g2.translate(-SLEIGH_X, -SLEIGH_Y);
  drawSleighAndReindeer(g2, S, 12, 0, 0, -0.18, 1, true);
  g2.restore();

  // Flat Santa-Tracker style celebratory confetti
  const CONFETTI_COLS = ['#FF3333', '#FFE14D', '#32A658', '#03B4C9', '#6F00FF', '#FFFFFF'];
  g2.save();
  for (let i = 0; i < 48; i++) {
    const col = CONFETTI_COLS[i % CONFETTI_COLS.length];
    const fallSpd = 68 + (i % 5) * 22;
    const startY = -((i * 41) % 320);
    const cy = reduceMotion
      ? ((i * 53) % (H - 80)) + 24
      : ((startY + t * fallSpd) % (H + 60)) - 20;
    if (cy < -20 || cy > H + 20) continue;
    const sway = reduceMotion ? 0 : Math.sin(t * (2.6 + (i % 4) * 0.5) + i * 1.3) * 18;
    const cx0 = ((i * 73 + 29) % (W - 40)) + 20 + sway;
    const ang = reduceMotion ? (i * 0.5) : (t * (2.2 + (i % 3) * 0.8) * (i % 2 ? 1 : -1) + i);
    const cw = (i % 3 === 0) ? 10 : 12;
    const ch = (i % 2 === 0) ? 6 : 8;
    g2.save();
    g2.translate(cx0, cy);
    g2.rotate(ang);
    g2.fillStyle = col;
    g2.fillRect(-cw / 2, -ch / 2, cw, ch);
    g2.restore();
  }
  g2.restore();

  if (t > 0.65) {
    const waveStars = (S && S.waveStars && S.waveStars.length)
      ? S.waveStars
      : Array.from({ length: SLEIGHS.length }, () => true);
    const starStr = waveStars.map(s => s ? '★' : '☆').join(' ');
    g2.textAlign = 'center';
    g2.font = "400 64px Lobster, 'Google Sans', cursive";
    g2.lineJoin = 'round';
    g2.strokeStyle = '#1D1D1D'; g2.lineWidth = 14;
    g2.strokeText(ENDING.big, W / 2, H * 0.60, 820);
    g2.fillStyle = '#FFE14D';
    g2.fillText(ENDING.big, W / 2, H * 0.60, 820);
    g2.font = "bold 20px 'Google Sans',sans-serif";
    g2.strokeStyle = '#1D1D1D'; g2.lineWidth = 7;
    g2.strokeText(ENDING.small, W / 2, H * 0.60 + 34, 820);
    g2.fillStyle = '#FFFFFF';
    g2.fillText(ENDING.small, W / 2, H * 0.60 + 34, 820);
    g2.font = "bold 36px 'Google Sans',sans-serif";
    g2.strokeStyle = '#1D1D1D'; g2.lineWidth = 9;
    g2.strokeText(starStr, W / 2, H * 0.60 + 78);
    g2.fillStyle = '#FF7733';
    g2.fillText(starStr, W / 2, H * 0.60 + 78);
    g2.textAlign = 'left';
  }
}

function drawGustWarning(g2, S) {
  if (!S.gustWarnT || S.gustWarnT <= 0) return;
  const pulse = reduceMotion ? 0.85 : (0.45 + 0.55 * Math.abs(Math.sin(S.t * 14)));
  const warnBelts = (S.gustWarnBelts && S.gustWarnBelts.length) ? S.gustWarnBelts : [0, 1, 2, 3, 4];
  const gl = grad('gustWarn', () => {
    const gr = g2.createLinearGradient(BUILD_X0 - 20, 0, TEETER_X + 10, 0);
    gr.addColorStop(0, 'rgba(56,189,248,0.55)');
    gr.addColorStop(1, 'rgba(224,242,254,0)');
    return gr;
  });
  g2.save();
  g2.lineCap = 'round';
  g2.lineJoin = 'round';
  for (const f of warnBelts) {
    const by = beltY(f) - 10;
    g2.globalAlpha = pulse;
    g2.fillStyle = gl;
    g2.fillRect(BUILD_X0 - 20, by - 26, (TEETER_X - BUILD_X0) + 30, 48);

    for (let i = 0; i < 3; i++) {
      const cx0 = BUILD_X0 - 4 + i * 24 + (reduceMotion ? 0 : ((S.t * 95) % 18));
      g2.strokeStyle = i % 2 === 0 ? '#FFFFFF' : '#7DD3FC';
      g2.globalAlpha = pulse * (1 - i * 0.22);
      g2.lineWidth = 3;
      g2.beginPath();
      g2.moveTo(cx0 - 8, by - 10);
      g2.lineTo(cx0 + 2, by);
      g2.lineTo(cx0 - 8, by + 10);
      g2.stroke();
    }
  }
  g2.restore();
}

function drawBounceArrow(g2, x, y, pulse, color = '#FDE047') {
  const bob = reduceMotion ? 0 : Math.sin(pulse * Math.PI * 2) * 7;
  const tipY = y + bob;
  g2.save();
  g2.fillStyle = color;
  g2.strokeStyle = '#1D1D1D';
  g2.lineWidth = 3.2;
  g2.lineJoin = 'round';
  g2.beginPath();
  g2.moveTo(x - 7, tipY - 30);
  g2.lineTo(x + 7, tipY - 30);
  g2.lineTo(x + 7, tipY - 15);
  g2.lineTo(x + 16, tipY - 15);
  g2.lineTo(x, tipY);
  g2.lineTo(x - 16, tipY - 15);
  g2.lineTo(x - 7, tipY - 15);
  g2.closePath();
  g2.fill();
  g2.stroke();
  g2.restore();
}

function drawHandSlots() {
  // Tray removed: held gifts are drawn directly at the elf's hands on each side.
}

function drawGuideArrows(g2, S) {
  const guide = getGuideTargets(S);
  const pulse = (S.uiT || S.t || 0) * 1.9;

  if (guide.chuteFloors && guide.chuteFloors.length) {
    const cx0 = CHUTE_BX + CHUTE_BW / 2;
    for (const cf of guide.chuteFloors) {
      const cy0 = chuteY(cf) - CHUTE_BH / 2 - 6;
      drawBounceArrow(g2, cx0, cy0, pulse, '#FDE047');
    }
  }
  if (guide.beltGifts && guide.beltGifts.length) {
    for (const bg of guide.beltGifts) {
      const gx = Math.max(BUILD_X0 + 36, Math.min(TEETER_X, bg.x));
      const gy = beltY(bg.belt) - 34;
      drawBounceArrow(g2, gx, gy, pulse, '#FDE047');
    }
  } else if (guide.beltGift || guide.beltFloor >= 0) {
    const gx = guide.beltGift
      ? Math.max(BUILD_X0 + 36, Math.min(TEETER_X, guide.beltGift.x))
      : (BUILD_X0 + TEETER_X) / 2;
    const bf = guide.beltGift ? guide.beltGift.belt : guide.beltFloor;
    const gy = beltY(bf) - 34;
    drawBounceArrow(g2, gx, gy, pulse, '#FDE047');
  } else if (guide.chuteFloor >= 0 && !(guide.chuteFloors && guide.chuteFloors.length)) {
    const cx0 = CHUTE_BX + CHUTE_BW / 2;
    const cy0 = chuteY(guide.chuteFloor) - CHUTE_BH / 2 - 6;
    drawBounceArrow(g2, cx0, cy0, pulse, '#FDE047');
  }
}

function drawBreatheCue(g2, S, elfChoice) {
  if (!S || !S.breatheCueT || S.breatheCueT <= 0) return;
  const e = S.elf;
  const d = ELVES[elfChoice] || ELVES[0];
  const elfH = d.front.h * ELF_SCALE;
  const dur = S.breatheCueDur || 3.0;
  const prog = Math.min(1, Math.max(0, 1 - S.breatheCueT / dur));
  const alpha = prog < 0.12 ? prog / 0.12 : (prog > 0.80 ? (1 - prog) / 0.20 : 1);
  const floatY = reduceMotion ? 0 : prog * 18;
  const bx = Math.max(BUILD_X0 + 60, Math.min(BUILD_X1 - 60, e.x));
  const by = Math.max(72, e.y - elfH - 12 - floatY);

  g2.save();
  g2.globalAlpha = Math.max(0, Math.min(1, alpha));
  g2.font = "400 28px Lobster, 'Google Sans', cursive";
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  g2.strokeStyle = 'rgba(15,23,42,.65)';
  g2.lineWidth = 4;
  const phewText = _msg`elfexpress_phew`;
  g2.strokeText(phewText, bx, by);
  g2.fillStyle = '#FFFFFF';
  g2.fillText(phewText, bx, by);
  g2.restore();
}

export const TUT_BOX_RECT = { x: 104, y: 120, w: 460, h: 124 };

function getActiveTextBox(S) {
  if (!S) return null;
  if (S.tut) return TUT[S.tut - 1] || null;
  if (S.snowballBoxUp) return SNOWBALL_TUT_BOX;
  return null;
}

function drawTutorialBox(g2, S) {
  const st = getActiveTextBox(S);
  if (!st || !st.text) return;
  const showTapFooter = Boolean(S.snowballBoxUp || st.go === 'ok');

  const boxW = 460;
  g2.save();
  g2.font = "bold 18px 'Google Sans',sans-serif";
  const lines = wrapText(g2, st.text, boxW - 44);
  const lineH = 25;
  const textH = lines.length * lineH;
  const boxH = textH + (showTapFooter ? 62 : 40);
  const boxX = Math.round((BUILD_X0 + BUILD_X1) / 2 - boxW / 2);
  const boxY = 132;

  TUT_BOX_RECT.x = boxX;
  TUT_BOX_RECT.y = boxY;
  TUT_BOX_RECT.w = boxW;
  TUT_BOX_RECT.h = boxH;

  // Diner Dash style small card with warm cream fill and crisp gold/amber border
  g2.shadowColor = 'rgba(15,23,42,.42)';
  g2.shadowBlur = 18;
  g2.shadowOffsetY = 6;
  g2.fillStyle = '#FFFBEB';
  g2.strokeStyle = '#D97706';
  g2.lineWidth = 4;
  g2.beginPath();
  g2.roundRect(boxX, boxY, boxW, boxH, 18);
  g2.fill();
  g2.shadowBlur = 0;
  g2.shadowOffsetY = 0;
  g2.stroke();

  g2.strokeStyle = '#FDE68A';
  g2.lineWidth = 2;
  g2.beginPath();
  g2.roundRect(boxX + 4, boxY + 4, boxW - 8, boxH - 8, 14);
  g2.stroke();

  g2.fillStyle = '#1E293B';
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  const startY = boxY + (showTapFooter ? 24 : 20) + lineH * 0.35;
  for (let i = 0; i < lines.length; i++) {
    g2.fillText(lines[i], boxX + boxW / 2, startY + i * lineH);
  }

  if (showTapFooter) {
    g2.font = "500 13px 'Google Sans',sans-serif";
    g2.fillStyle = '#64748B';
    g2.fillText(_msg`elfexpress_tut_footer_tap`, boxX + boxW / 2, boxY + boxH - 20);
  }
  g2.restore();
}

function drawTuneSpeedHud(g2, S) {
  if (!S || !S.tuneMode) return;
  const sleighNum = Math.min(SLEIGHS.length, (S.sleighsDone || 0) + 1);
  const timerStr = (S.sleighTimer || 0).toFixed(1);
  const slowed = S.snowballHitT > 0;
  const spdMul = slowed ? (TUNE.snowballSlowMul || 0.5) : 1.0;
  const runSpd = Math.round((TUNE.runSpeed || 1200) * spdMul);
  const climbSpd = Math.round((TUNE.climbSpeed || 700) * spdMul);
  const pct = Math.round((TUNE.speedPct || 100) * spdMul);
  const live = Math.round(S.liveSpeed || 0);
  const isMouse = S.inputMode === 'mouse';
  const modeName = isMouse ? 'Mouse' : 'Touch';
  const mulStr = isMouse ? '×1.15' : '×1.00';
  const tapNum = S.inputTapCount || 0;
  const slowTag = slowed ? ` [SNOWBALL ½ SPEED ${S.snowballHitT.toFixed(1)}s]` : '';
  const label = `Input: ${modeName} (${mulStr}) [tap #${tapNum}] · Sleigh ${sleighNum}/${SLEIGHS.length}: ${timerStr}s · Speed: ${runSpd}/${climbSpd} px/s (${pct}%)${slowTag} · Live ${live} px/s`;

  g2.save();
  g2.font = "bold 13px 'Google Sans',monospace,sans-serif";
  const w = Math.max(410, g2.measureText(label).width + 24);
  const x = Math.round((BUILD_X0 + BUILD_X1) / 2 - w / 2);
  const y = 14;
  g2.fillStyle = slowed ? 'rgba(12,74,110,.94)' : 'rgba(15,23,42,.90)';
  g2.strokeStyle = slowed ? '#7DD3FC' : (isMouse ? '#4ADE80' : '#38BDF8');
  g2.lineWidth = 2.2;
  g2.beginPath();
  g2.roundRect(x, y, w, 28, 8);
  g2.fill();
  g2.stroke();

  g2.fillStyle = '#F8FAFC';
  g2.textAlign = 'left';
  g2.textBaseline = 'middle';
  g2.fillText(label, x + 12, y + 14);
  g2.restore();
}


function drawBinPops(g2, S) {
  if (!S || !S.binPops || !S.binPops.length) return;
  g2.save();
  g2.font = "bold 20px 'Google Sans',sans-serif";
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  for (const bp of S.binPops) {
    const prog = Math.min(1, Math.max(0, bp.age / (bp.life || 0.95)));
    const alpha = prog < 0.10 ? prog / 0.10 : (prog > 0.68 ? (1 - prog) / 0.32 : 1);
    const lift = reduceMotion ? 12 : prog * 28;
    const sc = prog < 0.22 ? (0.88 + 0.32 * (prog / 0.22)) : 1.0;
    g2.save();
    g2.globalAlpha = Math.max(0, Math.min(1, alpha));
    g2.translate(bp.x || BIN_X, (bp.y || (BIN_Y - 26)) - lift);
    g2.scale(sc, sc);
    g2.fillStyle = '#FF3333';
    g2.strokeStyle = '#FFFFFF';
    g2.lineWidth = 2.5;
    g2.beginPath();
    g2.roundRect(-20, -13, 40, 26, 13);
    g2.fill();
    g2.stroke();
    g2.fillStyle = '#FFFFFF';
    g2.fillText('+1', 0, 1);
    g2.restore();
  }
  g2.restore();
}

export function renderScene(S, elfChoice, floors, sleighTargetVal, canCatch) {
  const stg = document.getElementById('stage');
  if (stg && stg.clientWidth > 0 && stg.clientHeight > 0 && (stg.clientWidth !== lastFitW || stg.clientHeight !== lastFitH)) {
    fit();
  }
  if (S.mode === 'takeoff' || (S.mode === 'over' && S.won)) {
    drawTakeoff(cx, S, S.takeoff);
    return;
  }

  cx.save();
  if (S.shake > 0 && !reduceMotion) {
    cx.translate((Math.random() - 0.5) * S.shake * 14, (Math.random() - 0.5) * S.shake * 14);
  }

  drawBackdrop(cx);
  if (bgReady) cx.drawImage(BG, 0, 0, W, H);

  drawDrift(cx, viewX0 - 20, viewX1 + 20, GROUND_Y + 8, S.snowDepth, true);
  drawLines(cx, S, floors, sleighTargetVal);
  drawWorkshop(cx, S, floors);
  drawGustWarning(cx, S);

  const front = gustFront(S);
  for (const g of S.gifts) {
    if (g.state === 'carried') continue;
    if (S.gustT > 0 && g.state === 'belt' && g.x < front) drawWind(cx, S, g);
    drawGift(cx, g);
  }
  drawElf(cx, S, S.elf, elfChoice);
  drawHandSlots(cx, S, S.elf);
  const bag = S.elf.bag || (S.elf.carrying ? [S.elf.carrying] : []);
  for (const g of bag) drawGift(cx, g);
  drawBreatheCue(cx, S, elfChoice);

  const canCarryMore = bag.length < (S.carryCap || 2);
  if (canCarryMore && canCatch && S.catchFlash <= 0) {
    const r = 26 + (reduceMotion ? 4 : Math.abs(Math.sin(S.t * 3.5)) * 8);
    cx.strokeStyle = '#FF7733'; cx.lineWidth = 4;
    cx.beginPath(); cx.arc(S.elf.x, carryY(S.elf.floor, elfChoice), r, 0, 7); cx.stroke();
  }
  if (S.catchFlash > 0) {
    cx.strokeStyle = 'rgba(245,166,35,' + S.catchFlash * 2.5 + ')'; cx.lineWidth = 5;
    cx.beginPath();
    cx.arc(S.elf.x, carryY(S.elf.floor, elfChoice), 26 + (0.3 - S.catchFlash) * 85, 0, 7); cx.stroke();
  }

  for (const p of S.fx) {
    cx.globalAlpha = Math.max(0, 1 - p.age / p.life); cx.fillStyle = p.color;
    if (p.star) {
      const z = p.r * 1.6;
      cx.beginPath();
      cx.moveTo(p.x, p.y - z); cx.lineTo(p.x + z * 0.3, p.y); cx.lineTo(p.x + z, p.y);
      cx.lineTo(p.x + z * 0.3, p.y + z * 0.3); cx.lineTo(p.x, p.y + z);
      cx.lineTo(p.x - z * 0.3, p.y + z * 0.3); cx.lineTo(p.x - z, p.y);
      cx.lineTo(p.x - z * 0.3, p.y);
      cx.closePath(); cx.fill();
    } else {
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
    }
  }
  cx.globalAlpha = 1;
  drawBinPops(cx, S);

  drawSnow(cx, S);
  drawGust(cx, S);

  drawGuideArrows(cx, S);
  drawTutorialBox(cx, S);
  drawTuneSpeedHud(cx, S);
  cx.restore();
}

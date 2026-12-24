// La mise en scène : le défilement donne une position dans un plan unique (T),
// et tout le reste (portrait, écrans, lampes) se déduit de T sans aucune coupure.
//   T = 0 ouverture · 1 à 4 projets · 5 concepts · 6 savoir-faire · 7 parcours · 8 contact

import { createRenderer, type Frame, type Lamp, type Panel, type Vec3 } from "./gl";
import { setRows } from "./row-title";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const step = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Pose = {
  px: number; // portrait : décalage horizontal (part de la largeur)
  py: number; // décalage vertical (part de la hauteur)
  ph: number; // échelle par rapport à l’ouverture
  key: number; // lampe principale
  kx: number;
  ky: number;
  kz: number;
  warm: number; // -1 froid, 1 chaud
  rim: number; // contre-jour
  amb: number;
  wall: number;
  fade: number;
  melt: number; // le bas du portrait se dissout dans le noir
};

const WIDE: Pose[] = [
  { px: 0, py: 0, ph: 1, key: 1.25, kx: 0.62, ky: -0.72, kz: 0.85, warm: 0.5, rim: 0.25, amb: 0.05, wall: 1, fade: 0.75, melt: 0 },
  { px: 0.25, py: 0, ph: 1, key: 0.05, kx: 0.9, ky: -0.5, kz: 0.4, warm: 0.2, rim: 0.05, amb: 0.012, wall: 0.4, fade: 0.8, melt: 0 },
  { px: -0.25, py: 0, ph: 1, key: 0.05, kx: -0.9, ky: -0.5, kz: 0.4, warm: 0, rim: 0.05, amb: 0.012, wall: 0.4, fade: 0.8, melt: 0 },
  { px: 0.25, py: 0, ph: 1, key: 0.05, kx: 0.9, ky: -0.5, kz: 0.4, warm: 0.2, rim: 0.05, amb: 0.012, wall: 0.4, fade: 0.8, melt: 0 },
  { px: -0.25, py: 0, ph: 1, key: 0.05, kx: -0.9, ky: -0.5, kz: 0.4, warm: 0, rim: 0.05, amb: 0.012, wall: 0.4, fade: 0.8, melt: 0 },
  { px: 0, py: -0.262, ph: 0.76, key: 0.02, kx: 0.6, ky: -0.8, kz: 0.4, warm: 0, rim: 0.05, amb: 0.012, wall: 0.4, fade: 0.9, melt: 1 },
  { px: 0.275, py: 0, ph: 1.02, key: 1, kx: -0.95, ky: -0.35, kz: 0.45, warm: -0.35, rim: 0.12, amb: 0.02, wall: 0.7, fade: 0.8, melt: 0 },
  { px: 0.8, py: 0, ph: 1.08, key: 0.02, kx: 0.9, ky: -0.6, kz: -0.1, warm: 0.7, rim: 0.36, amb: 0.006, wall: 0.4, fade: 0.9, melt: 0 },
  { px: 0.25, py: 0, ph: 1.02, key: 1.3, kx: -0.5, ky: -0.7, kz: 0.9, warm: 0.6, rim: 0.3, amb: 0.05, wall: 1, fade: 0.7, melt: 0 },
];
// Au téléphone, le portrait reste au centre, l’écran passe devant lui.
const NARROW: Pose[] = WIDE.map((p, i) => ({
  ...p,
  px: [0, 0.04, -0.04, 0.04, -0.04, 0, 0.2, 0.3, 0][i],
  py: [0, -0.3, -0.3, -0.3, -0.3, -0.335, -0.355, -0.95, -0.24][i],
  ph: [1, 0.62, 0.62, 0.62, 0.62, 0.5, 0.52, 0.8, 0.8][i],
  fade: 1,
  melt: 1,
}));

function pose(list: Pose[], T: number): Pose {
  const i = clamp(Math.floor(T), 0, list.length - 2);
  const t = clamp(T - i);
  const a = list[i];
  const b = list[i + 1];
  const out = { ...a };
  for (const k of Object.keys(a) as (keyof Pose)[]) out[k] = mix(a[k], b[k], t);
  return out;
}

const HUES: Vec3[] = [
  [0.34, 0.62, 1.7],
  [0.78, 0.44, 1.75],
  [1.6, 0.4, 0.95],
  [1.7, 0.66, 0.26],
  [1.4, 1.02, 0.66],
];

// Couleur dominante de chaque projet : elle soutient celle que l’écran affiche à l’instant.
const TINTS: Record<string, Vec3> = {
  invoka: [0.95, 0.3, 1.5],
  armd: [0.1, 0.42, 2.7],
  madmakers: [0.66, 1.1, 0.1],
  maickstream: [0.5, 0.2, 1.6],
  expelled: [1.5, 0.52, 0.22],
  frieren: [0.16, 0.85, 1.05],
  riot: [1.35, 0.62, 0.3],
};

type Shot = {
  el: HTMLElement;
  key: string;
  step: number;
  side: number;
  slot: number;
  video: HTMLVideoElement | null;
  rect: { x: number; y: number; w: number; h: number };
  color: Vec3;
  goal: Vec3;
};

export type Stage = { stop: () => void; measure: () => void; place: () => HTMLElement | null; show: (el: HTMLElement) => void };

export function startStage(root: HTMLElement, fail: () => void): Stage | null {
  const html = document.documentElement;
  const wallCanvas = root.querySelector<HTMLCanvasElement>("[data-wall]")!;
  const castCanvas = root.querySelector<HTMLCanvasElement>("[data-cast]")!;
  const photo = document.querySelector<HTMLImageElement>("[data-photo] img")!;
  const name = document.querySelector<HTMLElement>("[data-name]")!;
  const film = document.querySelector<HTMLElement>("[data-film]")!;
  const know = document.querySelector<HTMLElement>("[data-know]")!;
  const way = document.querySelector<HTMLElement>("[data-way]")!;
  const end = document.querySelector<HTMLElement>("[data-end]")!;
  const pause = document.querySelector<HTMLButtonElement>("[data-pause]");
  const rows = [...know.querySelectorAll<HTMLElement>("[data-row]")];
  const steps = [...document.querySelectorAll<HTMLElement>("[data-step]")];
  const bar = document.querySelector<HTMLElement>("[data-bar]")!;
  const title = document.querySelector<HTMLElement>(".concepts h3")!;

  let renderer: ReturnType<typeof createRenderer> = null;
  try {
    renderer = createRenderer(wallCanvas, castCanvas);
  } catch {
    renderer = null;
  }
  if (!renderer) return null;
  const gl = renderer;

  const shots: Shot[] = [...document.querySelectorAll<HTMLElement>("[data-shot]")].map((el) => ({
    el,
    key: el.dataset.shot!,
    step: Number(el.dataset.at),
    side: Number(el.dataset.side),
    slot: Number(el.dataset.slot ?? 0),
    video: el.querySelector("video"),
    rect: { x: 0, y: 0, w: 0, h: 0 },
    color: [0.1, 0.1, 0.12],
    goal: [0.1, 0.1, 0.12],
  }));

  // H : hauteur du décor, barres du navigateur repliées. S : hauteur toujours visible, sur laquelle la page est réglée.
  // Aucune des deux ne bouge quand la barre d’adresse du téléphone se replie : la scène ne saute pas.
  let W = 0;
  let H = 0;
  let S = 0;
  let narrow = false;
  let base = { x: 0, y: 0, w: 0, h: 0 };
  let marks: { from: number; to: number }[] = [];
  let filmTop = 0;
  let filmStep = 0;
  let poses = WIDE;
  let aim = 0;
  let run = false;
  let endAt = 0;
  let filmEnd = 0;
  let knowTop = 0;
  let knowLen = 1;
  let y = scrollY;
  let speed = 0;
  let mx = 0;
  let my = 0;
  let sx = 0;
  let sy = 0;
  let lit = 0;
  let last = 0;
  let raf = 0;
  let alive = true;
  let paused = false;
  let dirty = true;

  const topOf = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY;

  function measure() {
    const turned = W > 0 && W !== html.clientWidth;
    W = html.clientWidth;
    H = castCanvas.clientHeight;
    S = know.querySelector<HTMLElement>(".know-pin")!.offsetHeight;
    narrow = W <= 860;
    gl.resize(W, H, Math.min(devicePixelRatio || 1, narrow ? 2 : 1.6));
    // Le portrait de l’ouverture est posé par le CSS : la scène reprend exactement son cadre.
    const box = photo.parentElement!;
    base = {
      x: box.offsetLeft + box.offsetWidth / 2 - W / 2,
      y: box.offsetTop + box.offsetHeight / 2 - H / 2,
      w: box.offsetWidth,
      h: box.offsetHeight,
    };
    for (const s of shots) {
      let x = 0;
      let t = 0;
      let e: HTMLElement | null = s.el;
      while (e && !e.hasAttribute("data-pin")) {
        x += e.offsetLeft;
        t += e.offsetTop;
        e = e.offsetParent as HTMLElement | null;
      }
      s.rect = {
        x: x + s.el.offsetWidth / 2 - W / 2,
        y: t + s.el.offsetHeight / 2 - H / 2,
        w: s.el.offsetWidth,
        h: s.el.offsetHeight,
      };
    }
    // Son menton se pose juste au bord des images, quelle que soit la taille de l’écran :
    // « over » est le haut de sa photo, « chin » la ligne du menton, comptés depuis le haut.
    const sit = (p: Pose, over: number, chin: number, most: number): Pose => {
      const tall = Math.min(base.h * most, (chin - over) / 0.74);
      return { ...p, ph: tall / base.h, py: (chin - tall * 0.235 - H / 2 - base.y) / S };
    };
    const edge = (n: number) => {
      const r = shots.find((s) => s.step === n && s.slot === (n === 5 ? 1 : 0))!.rect;
      return r.y - r.h / 2 + H / 2;
    };
    poses = !narrow
      ? WIDE.map((p, i) => (i === 5 ? sit(p, 68, edge(5), 0.76) : p))
      : NARROW.map((p, i) => {
          if (i === 0 || i > 7) return p;
          // Sur un petit téléphone, il n’y a pas la place pour lui et le texte : il sort, sa lumière reste.
          if (S < 740 || i === 7) return { ...p, py: -0.95 };
          if (i === 5) return sit(p, 52, title.offsetTop - 44, 0.5);
          return i === 6 ? sit(p, 52, 52 + base.h * 0.34, 0.46) : sit(p, 52, edge(i), 0.62);
        });
    filmTop = topOf(film);
    const count = 5;
    filmStep = (film.offsetHeight - S) / (count - 1 + 0.66);
    filmEnd = filmTop + film.offsetHeight - S;
    knowTop = topOf(know);
    knowLen = Math.max(1, know.offsetHeight - S);
    marks = [{ from: -1, to: S * 0.06 }];
    for (let i = 0; i < count; i++) {
      const from = filmTop + i * filmStep;
      marks.push({ from, to: from + filmStep * 0.36 });
    }
    marks.push({ from: knowTop, to: knowTop + knowLen });
    const wayTop = topOf(way);
    endAt = topOf(end);
    const endTop = Math.min(endAt, html.scrollHeight - innerHeight);
    marks.push({ from: wayTop - S * 0.1, to: Math.max(wayTop, endTop - S * 0.75) });
    marks.push({ from: endTop, to: endTop + S * 4 });
    // Téléphone tourné ou fenêtre redimensionnée : on reste au même moment de la scène.
    if (turned && aim > 0.04) {
      scrollTo({ top: scrollFor(aim) });
      y = scrollY;
    }
    dirty = true;
  }

  function timeAt(v: number) {
    for (let i = 0; i < marks.length; i++) {
      const m = marks[i];
      if (v <= m.to) {
        if (v >= m.from || i === 0) {
          const q = clamp((v - m.from) / Math.max(1, m.to - m.from));
          return i + mix(i ? -0.035 : 0, i === marks.length - 1 ? 0 : 0.035, q);
        }
        const p = marks[i - 1];
        const f = clamp((v - p.to) / Math.max(1, m.from - p.to));
        return i - 1 + mix(0.035, 0.965, mix(f, smooth(f), 0.86));
      }
    }
    return marks.length - 1;
  }

  // Le chemin inverse : à quel défilement correspond un moment de la scène.
  function scrollFor(T: number) {
    let a = 0;
    let b = html.scrollHeight - innerHeight;
    for (let i = 0; i < 24; i++) {
      const m = (a + b) / 2;
      if (timeAt(m) < T) a = m;
      else b = m;
    }
    return b;
  }

  // Couleur moyenne de l’écran, relue pendant la lecture : c’est elle qui éclaire.
  const probe = document.createElement("canvas");
  probe.width = 8;
  probe.height = 5;
  const pc = probe.getContext("2d", { willReadFrequently: true })!;
  function sample(s: Shot, src: CanvasImageSource) {
    pc.drawImage(src, 0, 0, 8, 5);
    const d = pc.getImageData(0, 0, 8, 5).data;
    let r = 0;
    let g = 0;
    let b = 0;
    let bright = 0;
    for (let i = 0; i < d.length; i += 4) {
      const c = [d[i], d[i + 1], d[i + 2]].map((v) => Math.pow(v / 255, 2.2));
      const max = Math.max(...c);
      const k = 0.02 + (max - Math.min(...c)) * 1.6 + max * max * 0.22;
      r += c[0] * k;
      g += c[1] * k;
      b += c[2] * k;
      bright += max;
    }
    const top = Math.max(r, g, b, 0.0001);
    // la teinte de l’écran, franche ; sa clarté ne règle que la puissance
    const power = 0.75 + 0.75 * Math.pow(bright / 40, 0.5);
    const hue = [r, g, b].map((c) => Math.pow(c / top, 1.8));
    // à puissance égale, un bleu paraît bien plus sombre qu’un jaune
    const seen = 1.5 / (0.9 + 0.3 * hue[0] + 0.6 * hue[1]);
    const own = TINTS[s.key] ?? hue;
    s.goal = hue.map((c, i) => mix(c * seen, own[i], 0.68) * power) as Vec3;
  }

  function load(src: string) {
    return new Promise<HTMLImageElement>((ok, ko) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => ok(im);
      im.onerror = ko;
      im.src = src;
    });
  }

  const asked = new Set<string>();
  function want(s: Shot) {
    if (asked.has(s.key)) return;
    asked.add(s.key);
    load(s.el.dataset.poster!)
      .then((im) => {
        gl.setTexture(s.key, im);
        sample(s, im);
        s.color = [...s.goal];
        dirty = true;
      })
      .catch(() => {});
  }

  let tick = 0;
  function playback(T: number) {
    for (const s of shots) {
      const u = T - s.step;
      if (Math.abs(u) < 1.6) want(s);
      const v = s.video;
      if (!v) continue;
      const on = !paused && !document.hidden && u > -0.72 && u < 0.55;
      if (on && v.paused) {
        if (v.preload === "none") v.preload = "auto";
        v.play().catch(() => {});
      } else if (!on && !v.paused) v.pause();
      if (!v.paused && v.readyState >= 2 && gl.ready(s.key) && v.dataset.seen !== String(v.currentTime)) {
        v.dataset.seen = String(v.currentTime);
        gl.setTexture(s.key, v);
        if (tick % 6 === 0) sample(s, v);
        dirty = true;
      }
    }
    tick++;
  }

  function panelOf(s: Shot, T: number): Panel | null {
    const u = T - s.step;
    if (u < -0.985 || u > 0.985) return null;
    const { x, y: ty, w, h } = s.rect;
    const p: Panel = { key: s.key, x, y: ty, z: 0, w, h, ry: 0, rx: 0, bend: 0, light: 1, blur: 0, front: narrow || s.step === 5 };
    const side = s.side;
    const lean = narrow ? 0 : -side * 0.13;
    if (s.step === 5) {
      // Les trois concepts montent ensemble, l’un après l’autre.
      const late = narrow ? s.slot * 0.06 : [0.06, 0, 0.1][s.slot];
      if (u < 0) {
        const k = smooth(clamp((1 + u - 0.24 - late) / 0.5));
        p.y = mix(H * 0.95, ty, k);
        p.z = mix(H * 0.5, 0, k);
        p.rx = mix(0.9, 0, k);
        p.light = mix(0.1, 1, k);
      } else {
        // les deux du bord partent d’abord : ils ne se touchent jamais
        const k = clamp((u - (narrow ? 0.04 + s.slot * 0.05 : s.slot === 1 ? 0.06 : 0.04)) / 0.4);
        const e = 1 - Math.pow(1 - k, 1.7);
        // Ils s’écartent de part et d’autre : aucun ne passe devant son visage.
        // Ils montent avec la page, donc leur légende reste toujours dessous.
        const away = narrow ? -W * 0.8 : [-0.85, -0.62, 0.85][s.slot] * W;
        p.x = x + away * e;
        p.y = ty - Math.max(0, y - filmEnd);
        p.z = narrow ? 0 : mix(0, -H * 0.3, e);
        p.ry = -Math.sign(away) * (narrow ? 0.4 : 0.7) * e;
        p.light = 1 - step(0.55, 1, k);
      }
      if (!narrow) p.ry += (1 - s.slot) * 0.1;
      return p;
    }
    if (u < 0) {
      const k = clamp(1 + u);
      if (narrow) {
        const e = smooth(clamp((k - 0.2) / 0.8));
        p.x = mix(x + side * -W * 1.25, x, e);
        p.z = mix(-H * 0.6, 0, e);
        p.ry = mix(side * 0.9, 0, e);
        p.light = mix(0.2, 1, e);
        return p;
      }
      // Il sort de derrière la tête, s’écarte, puis avance.
      const e = k * k * (3 - 2 * k);
      const headX = pose(poses, T).px * W;
      const a: Vec3 = [headX, base.y - base.h * 0.2, -H * 1.5];
      const b: Vec3 = [x + side * w * 0.12, ty - h * 0.08, -H * 0.75];
      const q = 1 - e;
      p.x = q * q * a[0] + 2 * q * e * b[0] + e * e * x;
      p.y = q * q * a[1] + 2 * q * e * b[1] + e * e * ty;
      p.z = q * q * a[2] + 2 * q * e * b[2];
      p.ry = mix(-side * 1.05, lean, e);
      p.light = step(0.02, 0.62, k);
      p.blur = (1 - step(0.3, 0.92, k)) * 2.2;
    } else {
      const e = u * u * (2.1 - 1.1 * u);
      p.x = x + side * (narrow ? W * 1.3 : W * 0.62 + w * 0.4) * e;
      p.y = ty - (narrow ? 0 : H * 0.16) * e;
      p.z = (narrow ? -H * 0.4 : H * 0.42) * e;
      p.ry = mix(lean, narrow ? side * -0.9 : -side * 0.95, e);
      p.light = 1 - step(0.55, 1, u) * 0.7;
      p.blur = e * 2.4;
    }
    p.bend = clamp(speed / H, -1.4, 1.4) * 0.035;
    return p;
  }

  const toCss = (c: Vec3) =>
    `rgb(${c.map((v) => Math.round(255 * Math.pow(clamp((v / (v * 0.25 + 1)) * 1.25), 1 / 2.2))).join(" ")})`;

  let onStep = -1;
  let onRow = -1;
  function text(T: number) {
    const near = Math.round(T);
    const now = T > near - (near === 5 ? 0.16 : 0.22) && T < near + (near === 5 ? 0.05 : near ? 0.17 : 0.07) ? near : -1;
    if (now !== onStep) {
      onStep = now;
      for (const el of steps) el.toggleAttribute("data-on", Number(el.dataset.step) === now);
    }
    const k = clamp((y - knowTop) / knowLen);
    const r = Math.min(rows.length - 1, Math.floor(k * rows.length * 0.9999));
    if (r !== onRow) {
      onRow = r;
      rows.forEach((el, i) => el.toggleAttribute("data-on", i === r));
      setRows({ open: r });
    }
  }

  // Le nom et l’accroche ne se fixent à l’écran qu’une fois la scène en marche :
  // si la page s’ouvre au milieu, ils ne passent jamais par-dessus la section.
  function begin() {
    run = true;
    dirty = true;
    html.classList.add("run");
  }

  let born = 0;
  let barAt = -1;
  function frame(now: number) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    born ||= now;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const target = scrollY;
    const before = y;
    // La page rouverte au milieu : on arrive directement au bon endroit.
    if (now - born < 1500 && Math.abs(target - y) > H) y = target;
    aim = timeAt(target);
    y += (target - y) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - y) < 0.15) y = target;
    speed = mix(speed, (y - before) / Math.max(dt, 0.001), 0.2);
    sx += (mx - sx) * (1 - Math.exp(-dt * 4));
    sy += (my - sy) * (1 - Math.exp(-dt * 4));
    if (lit < 1 && gl.ready("face")) lit = Math.min(1, lit + dt / 1.5);
    const T = timeAt(y);
    playback(T);
    let moving = Math.abs(target - y) > 0 || Math.abs(speed) > 1 || Math.abs(mx - sx) + Math.abs(my - sy) > 0.002 || lit < 1;
    for (const s of shots) {
      if (Math.abs(T - s.step) > 1) continue;
      for (let i = 0; i < 3; i++) {
        const d = s.goal[i] - s.color[i];
        s.color[i] += d * (1 - Math.exp(-dt * 2.2));
        if (Math.abs(d) > 0.004) moving = true;
      }
    }
    if (!moving && !dirty) return;
    dirty = false;
    text(T);

    // La barre du haut devient opaque quand du texte défile dessous.
    const b = +step(5.45, 5.9, T).toFixed(2);
    if (b !== barAt) bar.style.setProperty("--bar", String((barAt = b)));

    const p = pose(poses, T);
    const k = clamp((y - knowTop) / knowLen);
    const inKnow = 1 - clamp(Math.abs(T - 6) * 1.6);
    const mouse = Math.max(0, 1 - T * 1.4) + Math.max(0, 1 - (8 - T) * 1.4);
    // Au téléphone, le portrait du contact est posé sur la page : il arrive et repart avec elle.
    const toEnd = y - endAt;
    const held = narrow && toEnd > S * -1.2;
    const px = base.x + (held ? 0 : p.px * W) + sx * -6;
    const py = base.y + (held ? NARROW[8].py * S - toEnd : p.py * S) + sy * -4;
    const pw = base.w * p.ph;
    const ph = base.h * p.ph;
    // Dès que son bas remonterait dans l’image, il se fond dans le noir : jamais de bord coupé.
    const gap = H / 2 - (py + ph / 2);
    const melt = Math.max(p.melt, step(-H * 0.03, H * 0.005, gap));
    const headY = clamp((held ? base.y + p.py * S : py) - ph * 0.14, H * -0.4, H * 0.4);
    const lampX = clamp(px, -W * 0.28, W * 0.28);
    // En savoir-faire, la lampe tourne autour de lui au fil des étapes.
    const turn = (k - 0.5) * 2 * inKnow;
    const kx = p.kx + turn * 0.95 + sx * 0.75 * mouse;
    const ky = p.ky + sy * 0.4 * mouse;
    const kz = p.kz + (1 - Math.abs(turn)) * 0.3 * inKnow;
    const warm: Vec3 = [1 + 0.16 * p.warm, 1, 1 - 0.26 * p.warm];
    // … et sa couleur glisse du bleu au rose, puis à l’ambre.
    const h = k * (HUES.length - 1);
    const hi = Math.min(HUES.length - 2, Math.floor(h));
    const tint = warm.map((c, n) => mix(c, mix(HUES[hi][n], HUES[hi + 1][n], h - hi), smooth(inKnow))) as Vec3;
    const on = smooth(lit);
    const rim = p.rim * 5 * on;
    const lamps: Lamp[] = [
      { at: [px + kx * H * 0.8, headY + ky * H * 0.8, kz * H * 0.8], color: tint.map((c) => c * p.key * 1.9 * on) as Vec3, reach: H * 1.05, wash: 0.3 * p.wall },
      { at: [lampX - H * 0.75, headY - H * 0.25, -H * 0.24], color: [0.34 * rim, 0.56 * rim, 1.5 * rim], reach: H * 0.7, wash: 0.07 },
      { at: [lampX + H * 0.75, headY - H * 0.25, -H * 0.24], color: [1.5 * rim, 0.72 * rim, 0.3 * rim], reach: H * 0.7, wash: 0.07 },
    ];
    // Les contre-jours éclairent le portrait, pas le mur juste derrière eux.
    const panels: Panel[] = [];
    for (const s of shots) {
      const q = panelOf(s, T);
      if (!q) continue;
      panels.push(q);
      const u = T - s.step;
      const power = (u < 0 ? step(-0.96, -0.3, u) : 1 - step(0.2, 0.95, u)) * (s.step === 5 ? 1.5 : 2.6);
      const c = s.color;
      const front = narrow || s.step === 5;
      lamps.push({
        at: front
          ? [q.x * 1.3 + (narrow ? -s.side * W * 0.7 * (1 - Math.abs(u)) : 0), Math.min(q.y, headY + H * 0.1), q.z + H * 0.42]
          : [q.x, q.y - H * 0.05, q.z + H * 0.3],
        color: [c[0] * power, c[1] * power, c[2] * power],
        reach: H * (s.step === 5 ? 0.62 : 0.8),
        // arrivé devant, l’écran est loin du mur : on garde quand même la pièce baignée de sa couleur
        wash: s.step === 5 ? 0.42 : mix(0.95, 0.3, step(0, 0.55, Math.abs(u))),
      });
    }
    lamps.sort((a, b) => b.color[0] + b.color[1] + b.color[2] - (a.color[0] + a.color[1] + a.color[2]));
    const f: Frame = {
      w: W,
      h: H,
      lamps,
      portrait: { x: px, y: py, w: pw, h: ph, fade: p.fade, melt, tilt: sx * 0.035 + clamp(p.px * -0.25, -0.08, 0.08) },
      ambient: p.amb,
      wall: [0.0068 * (0.6 + p.wall), 0.0072 * (0.6 + p.wall), 0.0086 * (0.6 + p.wall)],
      panels,
    };
    gl.draw(f);

    // Le nom est peint sur le mur : il reçoit la même lumière que lui.
    if (T < 1.05) {
      const on2 = 1 - step(0.15, 0.85, T);
      const spot = (at: number): Vec3 => {
        const wx = at * W;
        const c: Vec3 = [0.02, 0.021, 0.025];
        const l = lamps.find((q) => q.reach === H * 1.05);
        if (l) {
          const d2 = ((l.at[0] - wx) ** 2 + (l.at[1] + H * 0.2) ** 2 + (l.at[2] + H * 0.4) ** 2) / (H * H);
          const g = 1.35 / (0.75 + d2 * d2 * 0.5);
          for (let i = 0; i < 3; i++) c[i] += l.color[i] * g * 0.42 * on2;
        }
        return c;
      };
      name.style.setProperty("--a", toCss(spot(-0.45)));
      name.style.setProperty("--b", toCss(spot(0)));
      name.style.setProperty("--c", toCss(spot(0.45)));
      if (run) name.style.transform = `translate3d(0,${(-y * 0.72).toFixed(1)}px,0)`;
    } else if (run) name.style.transform = "translate3d(0,-100vh,0)"; // hors de l’image, mais toujours lu par un lecteur d’écran
  }

  const goTo = (n: number) => scrollTo({ top: n === 0 ? 0 : filmTop + (n - 1) * filmStep + filmStep * 0.16 });
  const onFocus = (e: FocusEvent) => {
    if (e.target === pause && aim < 0.6) return goTo(1); // sinon il s’afficherait sur l’ouverture
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-step]");
    if (el && !el.hasAttribute("data-on")) goTo(Number(el.dataset.step));
  };
  const onRowClick = (e: MouseEvent) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>("[data-row]");
    if (!row || !(e.target as HTMLElement).closest("button")) return;
    const i = rows.indexOf(row);
    scrollTo({ top: knowTop + (knowLen * (i + 0.5)) / rows.length, behavior: "smooth" });
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    mx = (e.clientX / W - 0.5) * 2;
    my = (e.clientY / H - 0.5) * 2;
  };
  const onPause = () => {
    paused = !paused;
    pause!.toggleAttribute("data-paused", paused);
    dirty = true;
  };
  const wake = () => {
    dirty = true;
    if (document.hidden) for (const s of shots) s.video?.pause();
  };

  // À l’impression, la page reprend sa version simple, avec tout son contenu.
  const beforePrint = () => html.classList.remove("scene");
  const afterPrint = () => html.classList.add("scene");
  addEventListener("beforeprint", beforePrint);
  addEventListener("afterprint", afterPrint);

  const ro = new ResizeObserver(measure);
  ro.observe(document.body);
  addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("visibilitychange", wake);
  document.addEventListener("focusin", onFocus);
  know.addEventListener("click", onRowClick);
  pause?.addEventListener("click", onPause);

  Promise.all([load("/media/rayan-lumiere.webp"), load("/media/rayan-relief.webp")])
    .then(([a, b]) => {
      if (!alive) return;
      gl.setTexture("relief", b);
      gl.setTexture("face", a);
      html.classList.add("lit");
      dirty = true;
    })
    .catch(() => alive && fail());

  measure();
  document.fonts?.ready.then(() => alive && measure());
  aim = timeAt(y);
  text(aim);
  const later = aim < 0.05 ? 0 : window.setTimeout(begin, 450);
  if (!later) begin();
  raf = requestAnimationFrame(frame);
  if (process.env.NODE_ENV !== "production") {
    (window as unknown as Record<string, unknown>).__scene = { time: () => timeAt(y) };
  }

  function place(): HTMLElement | null {
    const n = Math.round(aim);
    if (n === 0) return document.querySelector<HTMLElement>(".hero");
    if (n < 6) return steps.find((el) => Number(el.dataset.step) === n) ?? null;
    if (n === 6) return rows[onRow];
    if (n === 8) return end;
    const list = [...way.querySelectorAll<HTMLElement>(".way-head, .step, .tools")];
    return list.filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.4).pop() ?? list[0];
  }
  function show(el: HTMLElement) {
    const i = rows.indexOf(el);
    if (el.dataset.step) goTo(Number(el.dataset.step));
    else if (i >= 0) scrollTo({ top: knowTop + (knowLen * (i + 0.5)) / rows.length });
    else scrollTo({ top: el.matches(".hero") ? 0 : topOf(el) - (el === end ? 0 : S * 0.2) });
    y = scrollY;
  }
  function stop() {
    alive = false;
    clearTimeout(later);
    cancelAnimationFrame(raf);
    for (const s of shots) s.video?.pause();
    name.removeAttribute("style");
    gl.dispose();
    ro.disconnect();
    removeEventListener("beforeprint", beforePrint);
    removeEventListener("afterprint", afterPrint);
    removeEventListener("pointermove", onMove);
    document.removeEventListener("visibilitychange", wake);
    document.removeEventListener("focusin", onFocus);
    know.removeEventListener("click", onRowClick);
    pause?.removeEventListener("click", onPause);
  }
  return { stop, measure, place, show };
}

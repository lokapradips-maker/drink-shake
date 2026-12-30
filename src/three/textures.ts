import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

/** Deterministic random generator so scenes look identical on every visit */
export function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Draw = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void;

function tex(key: string, w: number, h: number, draw: Draw, color = true) {
  let t = cache.get(key);
  if (t) return t;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h, rng(key.length * 977 + w));
  t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}

function dots(g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, color: string, min: number, max: number) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.arc(r() * w, r() * h, min + r() * (max - min), 0, Math.PI * 2);
    g.fill();
  }
}

export const strawberrySkin = () =>
  tex("sb-skin", 512, 512, (g, w, h, r) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#f2634a");
    gr.addColorStop(0.22, "#dc1c2c");
    gr.addColorStop(0.7, "#c20a24");
    gr.addColorStop(1, "#8e0419");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    dots(g, r, w, h, 1400, "rgba(120,0,15,0.18)", 1, 5);
    dots(g, r, w, h, 900, "rgba(255,110,90,0.16)", 1, 3);
  });

export const strawberryCut = () =>
  tex("sb-cut", 512, 512, (g, w, h, r) => {
    g.fillStyle = "#cf1029";
    g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.48, w * 0.5);
    gr.addColorStop(0, "#fff1ea");
    gr.addColorStop(0.3, "#ffc4bd");
    gr.addColorStop(0.62, "#f45a62");
    gr.addColorStop(0.92, "#d3142b");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.lineCap = "round";
    for (let i = 0; i < 90; i++) {
      const a = r() * Math.PI * 2;
      const l = 80 + r() * 130;
      g.strokeStyle = `rgba(255,235,230,${0.25 + r() * 0.4})`;
      g.lineWidth = 1 + r() * 3;
      g.beginPath();
      g.moveTo(w / 2 + Math.cos(a) * 25, h * 0.46 + Math.sin(a) * 45);
      g.quadraticCurveTo(
        w / 2 + Math.cos(a + 0.25) * l * 0.6,
        h * 0.46 + Math.sin(a + 0.25) * l * 0.6,
        w / 2 + Math.cos(a) * l,
        h * 0.46 + Math.sin(a) * l,
      );
      g.stroke();
    }
    g.fillStyle = "rgba(255,246,238,0.9)";
    g.beginPath();
    g.ellipse(w / 2, h * 0.42, 26, 95, 0, 0, Math.PI * 2);
    g.fill();
  });

export const mangoSkin = () =>
  tex("mg-skin", 1024, 512, (g, w, h, r) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#e2471b");
    gr.addColorStop(0.35, "#ff9a0d");
    gr.addColorStop(0.75, "#ffc416");
    gr.addColorStop(1, "#b9b51c");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const x = r() * w;
      const y = r() * h * 0.7;
      const rad = 40 + r() * 120;
      const b = g.createRadialGradient(x, y, 0, x, y, rad);
      b.addColorStop(0, r() > 0.45 ? "rgba(210,35,20,0.45)" : "rgba(255,210,40,0.4)");
      b.addColorStop(1, "rgba(255,150,0,0)");
      g.fillStyle = b;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    dots(g, r, w, h, 2200, "rgba(255,240,150,0.45)", 0.6, 2);
    dots(g, r, w, h, 150, "rgba(90,45,0,0.3)", 0.6, 2);
  });

export const mangoFlesh = () =>
  tex("mg-flesh", 512, 512, (g, w, h, r) => {
    g.fillStyle = "#ffab00";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      const x = r() * w;
      const y = r() * h;
      g.strokeStyle = r() > 0.5 ? `rgba(255,220,70,${0.2 + r() * 0.4})` : `rgba(235,120,0,${0.2 + r() * 0.3})`;
      g.lineWidth = 2 + r() * 6;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 20, y + 4, x + 40, y - 6, x + 50 + r() * 70, y + r() * 14 - 7);
      g.stroke();
    }
  });

/** Height pattern shared by the pineapple geometry and its skin texture */
export const pineBump = (a: number, y: number) => Math.abs(Math.sin(a * 6 + y * 5.4) * Math.sin(a * 6 - y * 5.4));

export const pineappleSkin = () =>
  tex("pa-skin", 768, 768, (g, w, h, r) => {
    const img = g.createImageData(w, h);
    for (let py = 0; py < h; py++) {
      const y = (0.5 - py / h) * 3;
      for (let px = 0; px < w; px++) {
        const a = (px / w) * Math.PI * 2;
        const b = pineBump(a, y);
        const edge = Math.min(1, b * 3.2);
        const centre = Math.max(0, (b - 0.72) / 0.28);
        const n = r() * 26 - 13;
        const i = (py * w + px) * 4;
        const tip = Math.max(0, (b - 0.93) / 0.07);
        const green = (1 - edge) * 40 + Math.max(0, -y) * 6;
        img.data[i] = 66 + edge * 154 - centre * 92 + tip * 90 + n;
        img.data[i + 1] = 58 + edge * 122 - centre * 68 + tip * 70 + green * 0.5 + n;
        img.data[i + 2] = 10 + edge * 10 + centre * 4 + tip * 30;
        img.data[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  });

function radialFibres(g: CanvasRenderingContext2D, r: () => number, cx: number, cy: number, r0: number, r1: number, n: number, color: string) {
  g.strokeStyle = color;
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const s = r0 + r() * (r1 - r0) * 0.5;
    const e = s + r() * (r1 - s);
    g.lineWidth = 1 + r() * 3.5;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s);
    g.lineTo(cx + Math.cos(a) * e, cy + Math.sin(a) * e);
    g.stroke();
  }
}

const disc = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, color: string | CanvasGradient) => {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fill();
};

export const pineappleFace = () =>
  tex("pa-face", 512, 512, (g, w, _h, r) => {
    const c = w / 2;
    g.fillStyle = "#b9820c";
    g.fillRect(0, 0, w, w);
    disc(g, c, c, c * 0.93, "#ffd21f");
    radialFibres(g, r, c, c, c * 0.2, c * 0.9, 600, "rgba(255,240,140,0.6)");
    radialFibres(g, r, c, c, c * 0.3, c * 0.9, 200, "rgba(232,160,0,0.45)");
    disc(g, c, c, c * 0.22, "#ffe98a");
    radialFibres(g, r, c, c, 0, c * 0.22, 90, "rgba(255,252,210,0.8)");
  });

export const kiwiSkin = () =>
  tex("kw-skin", 512, 512, (g, w, h, r) => {
    g.fillStyle = "#806031";
    g.fillRect(0, 0, w, h);
    dots(g, r, w, h, 1600, "rgba(60,40,12,0.35)", 1, 4);
    for (let i = 0; i < 5200; i++) {
      const x = r() * w;
      const y = r() * h;
      g.strokeStyle = r() > 0.5 ? "rgba(214,184,120,0.5)" : "rgba(80,56,20,0.5)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + r() * 6 - 3, y + r() * 9);
      g.stroke();
    }
  });

export const kiwiFace = () =>
  tex("kw-face", 768, 768, (g, w, _h, r) => {
    const c = w / 2;
    g.fillStyle = "#7a5a28";
    g.fillRect(0, 0, w, w);
    const gr = g.createRadialGradient(c, c, c * 0.15, c, c, c * 0.95);
    gr.addColorStop(0, "#d8ee8a");
    gr.addColorStop(0.45, "#8cc820");
    gr.addColorStop(0.85, "#63a30c");
    gr.addColorStop(1, "#8ab02c");
    disc(g, c, c, c * 0.95, gr);
    radialFibres(g, r, c, c, c * 0.22, c * 0.92, 750, "rgba(222,244,140,0.55)");
    disc(g, c, c, c * 0.2, "#f4f7cf");
    radialFibres(g, r, c, c, c * 0.14, c * 0.42, 140, "rgba(248,250,215,0.85)");
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + r() * 0.08;
      const d = c * (0.34 + (i % 2) * 0.09 + r() * 0.04);
      g.save();
      g.translate(c + Math.cos(a) * d, c + Math.sin(a) * d);
      g.rotate(a);
      g.fillStyle = "rgba(235,248,170,0.5)";
      g.beginPath();
      g.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#14140a";
      g.beginPath();
      g.ellipse(0, 0, 13, 6.5, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  });

export const orangeSkin = () =>
  tex("or-skin", 512, 512, (g, w, h, r) => {
    g.fillStyle = "#ff8406";
    g.fillRect(0, 0, w, h);
    dots(g, r, w, h, 3200, "rgba(196,78,0,0.35)", 0.8, 2.6);
    dots(g, r, w, h, 2400, "rgba(255,186,70,0.35)", 0.6, 2);
  });

export const poreBump = () =>
  tex(
    "pores",
    512,
    512,
    (g, w, h, r) => {
      g.fillStyle = "#999";
      g.fillRect(0, 0, w, h);
      dots(g, r, w, h, 3400, "rgba(30,30,30,0.55)", 1, 3);
    },
    false,
  );

export const orangeFace = () =>
  tex("or-face", 768, 768, (g, w, _h, r) => {
    const c = w / 2;
    g.fillStyle = "#ff8406";
    g.fillRect(0, 0, w, w);
    disc(g, c, c, c * 0.93, "#ffb347");
    disc(g, c, c, c * 0.89, "#fff0d2");
    const N = 10;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2 + 0.035;
      const a1 = ((i + 1) / N) * Math.PI * 2 - 0.035;
      g.save();
      g.beginPath();
      g.moveTo(c + Math.cos((a0 + a1) / 2) * c * 0.1, c + Math.sin((a0 + a1) / 2) * c * 0.1);
      g.arc(c, c, c * 0.84, a0, a1);
      g.closePath();
      g.clip();
      g.fillStyle = "#ff9208";
      g.fillRect(0, 0, w, w);
      for (let k = 0; k < 130; k++) {
        const a = a0 + r() * (a1 - a0);
        const d = c * (0.15 + r() * 0.68);
        g.save();
        g.translate(c + Math.cos(a) * d, c + Math.sin(a) * d);
        g.rotate(a);
        g.fillStyle = r() > 0.4 ? `rgba(255,190,50,${0.4 + r() * 0.5})` : "rgba(240,100,0,0.5)";
        g.beginPath();
        g.ellipse(0, 0, 14 + r() * 14, 4 + r() * 4, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.restore();
    }
    disc(g, c, c, c * 0.1, "#fff4de");
  });

export const shakeTexture = (id: string, base: string) =>
  tex(`shake-${id}`, 1024, 512, (g, w, h, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    // creamy marbled swirls
    g.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      const y = r() * h;
      const x = r() * w;
      const len = 120 + r() * 320;
      const light = r() > 0.4;
      g.strokeStyle = light ? "rgba(255,250,235,0.07)" : "rgba(110,30,0,0.035)";
      g.lineWidth = 6 + r() * 34;
      for (const off of [0, -w]) {
        g.beginPath();
        g.moveTo(x + off, y);
        g.bezierCurveTo(x + off + len * 0.3, y - 60 * r(), x + off + len * 0.6, y + 60 * r(), x + off + len, y - 20);
        g.stroke();
      }
    }
    const flecks: Record<string, [string, number, number]> = {
      strawberry: ["rgba(178,8,40,0.75)", 650, 4],
      mango: ["rgba(235,110,0,0.5)", 380, 3.5],
      pineapple: ["rgba(214,150,0,0.55)", 500, 3],
      kiwi: ["rgba(18,22,6,0.85)", 520, 3.2],
      orange: ["rgba(214,70,0,0.6)", 520, 3],
    };
    const [col, n, size] = flecks[id];
    dots(g, r, w, h, n, col, 0.8, size);
    // soft cream gradient toward the top
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "rgba(255,248,232,0.5)");
    gr.addColorStop(0.2, "rgba(255,248,232,0.04)");
    gr.addColorStop(1, "rgba(60,0,0,0.12)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });

export const strawTexture = (color: string) =>
  tex(`straw-${color}`, 64, 512, (g, w, h) => {
    g.fillStyle = "#fbf1e2";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = color;
    g.lineWidth = 26;
    for (let y = -64; y < h + 64; y += 70) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y + 40);
      g.stroke();
    }
  });

export const labelTexture = () =>
  tex("label", 1024, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,0.95)";
    g.textAlign = "center";
    g.font = "800 98px 'Bricolage Grotesque Variable', sans-serif";
    g.fillText("MILKSHAKE", w / 2, 130);
    g.font = "italic 400 40px 'Fraunces Variable', serif";
    g.fillText("sip the happiness", w / 2, 190);
  });

export const glowTexture = () =>
  tex("glow", 128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, "rgba(255,255,255,0.9)");
    gr.addColorStop(0.55, "rgba(255,255,255,0.35)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
  });

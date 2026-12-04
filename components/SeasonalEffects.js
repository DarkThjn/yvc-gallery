"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CHRISTMAS, TET, getActiveSeason } from "@/lib/season";

const EFFECTS = {
  [CHRISTMAS]: {
    prefKey: "yvc-snow",
    icon: "❄",
    onLabel: "Tắt hiệu ứng tuyết rơi",
    offLabel: "Bật hiệu ứng tuyết rơi",
    onTitle: "Tắt tuyết",
    offTitle: "Bật tuyết",
  },
  [TET]: {
    prefKey: "yvc-petals",
    icon: "🌸",
    onLabel: "Tắt hiệu ứng hoa rơi",
    offLabel: "Bật hiệu ứng hoa rơi",
    onTitle: "Tắt hoa rơi",
    offTitle: "Bật hoa rơi",
  },
};

// Hiệu ứng rơi theo mùa (tuyết / hoa mai, hoa đào) + nút bật/tắt.
// Mùa đang dùng đọc từ <html data-season>, do script khởi động trong layout gắn.
export default function SeasonalEffects() {
  const pathname = usePathname();
  const [season, setSeason] = useState(null);
  const [enabled, setEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const active = getActiveSeason();
    setSeason(EFFECTS[active] ? active : null);
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    try {
      const key = EFFECTS[active]?.prefKey;
      if (key && window.localStorage.getItem(key) === "off") setEnabled(false);
    } catch {
      // Bộ nhớ có thể bị chặn ở chế độ riêng tư.
    }
  }, []);

  // Không chạy hiệu ứng trong trang quản trị.
  if (!season || reducedMotion || pathname?.startsWith("/admin")) return null;

  const fx = EFFECTS[season];

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    try {
      window.localStorage.setItem(fx.prefKey, next ? "on" : "off");
    } catch {
      // bỏ qua
    }
  }

  return (
    <>
      {enabled && <ParticleFall season={season} />}
      <button
        type="button"
        onClick={toggle}
        className="season-fx-toggle"
        aria-pressed={enabled}
        title={enabled ? fx.onTitle : fx.offTitle}
        aria-label={enabled ? fx.onLabel : fx.offLabel}
      >
        <span aria-hidden="true">{fx.icon}</span>
      </button>
    </>
  );
}

function ParticleFall({ season }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const kinds = season === TET ? makeTetKinds(dpr) : makeSnowKinds(dpr);

    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    let last = performance.now();

    function pickKind() {
      let r = Math.random();
      for (const kind of kinds) {
        if (r < kind.weight) return kind;
        r -= kind.weight;
      }
      return kinds[kinds.length - 1];
    }

    function makeParticle(randomY) {
      const kind = pickKind();
      return {
        kind,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -24,
        size: kind.size[0] + Math.random() * (kind.size[1] - kind.size[0]),
        speed: kind.speed[0] + Math.random() * (kind.speed[1] - kind.speed[0]),
        sway: kind.sway[0] + Math.random() * (kind.sway[1] - kind.sway[0]),
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * kind.spin,
        angle: Math.random() * Math.PI * 2,
        // lật cánh hoa theo trục để trông như đang xoay trong gió
        flip: kind.flip ? Math.random() * Math.PI * 2 : 0,
        alpha: kind.alpha[0] + Math.random() * (kind.alpha[1] - kind.alpha[0]),
      };
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const density = season === TET ? 22 : 16;
      const count = Math.round(Math.min(80, Math.max(16, width / density)));
      particles = Array.from({ length: count }, () => makeParticle(true));
    }

    function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.speed * dt;
        p.phase += dt * 0.9;
        p.angle += p.spin * dt;
        if (p.kind.flip) p.flip += dt * 2.2;
        const x = p.x + Math.sin(p.phase) * p.sway;

        if (p.y > height + 24) Object.assign(p, makeParticle(false));

        ctx.globalAlpha = p.alpha;
        if (p.kind.spin || p.kind.flip) {
          ctx.save();
          ctx.translate(x, p.y);
          ctx.rotate(p.angle);
          if (p.kind.flip) ctx.scale(Math.max(0.25, Math.abs(Math.cos(p.flip))), 1);
          ctx.drawImage(p.kind.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        } else {
          ctx.drawImage(p.kind.sprite, x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    }

    function onVisibility() {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    resize();
    frame = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [season]);

  return <canvas ref={canvasRef} className="season-fx-canvas" aria-hidden="true" />;
}

/* ---------- Giáng sinh: tuyết ---------- */

function makeSnowKinds(dpr) {
  return [
    {
      sprite: makeDotSprite(dpr),
      weight: 0.84,
      size: [5, 11],
      speed: [22, 62],
      sway: [10, 32],
      spin: 0,
      alpha: [0.7, 1],
    },
    {
      sprite: makeCrystalSprite(dpr),
      weight: 0.16,
      size: [13, 22],
      speed: [18, 36],
      sway: [10, 32],
      spin: 0.8,
      alpha: [0.7, 1],
    },
  ];
}

// Nền trang rất sáng nên bông tuyết cần viền ấm để còn nhìn thấy.
function makeDotSprite(dpr) {
  const size = Math.round(32 * dpr);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.97)");
  grad.addColorStop(0.6, "rgba(200,160,174,0.45)");
  grad.addColorStop(1, "rgba(200,160,174,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function makeCrystalSprite(dpr) {
  const size = Math.round(48 * dpr);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const r = size / 2;
  g.translate(r, r);
  g.lineCap = "round";

  for (const [color, width] of [
    ["rgba(160,90,110,0.6)", 3.6 * dpr],
    ["rgba(255,255,255,0.95)", 1.6 * dpr],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    for (let i = 0; i < 6; i += 1) {
      g.save();
      g.rotate((Math.PI / 3) * i);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -r * 0.82);
      g.moveTo(0, -r * 0.5);
      g.lineTo(-r * 0.2, -r * 0.68);
      g.moveTo(0, -r * 0.5);
      g.lineTo(r * 0.2, -r * 0.68);
      g.stroke();
      g.restore();
    }
  }
  return c;
}

/* ---------- Tết: hoa mai, hoa đào ---------- */

function makeTetKinds(dpr) {
  return [
    {
      // bông mai vàng
      sprite: makeBlossomSprite(dpr, {
        petal: ["#FFE07A", "#F5B92E"],
        edge: "rgba(196,120,20,0.55)",
        center: "#D9480F",
        stamen: "#B45309",
      }),
      weight: 0.32,
      size: [14, 22],
      speed: [20, 40],
      sway: [18, 44],
      spin: 1.2,
      alpha: [0.85, 1],
    },
    {
      // bông đào hồng
      sprite: makeBlossomSprite(dpr, {
        petal: ["#FFE1EA", "#F27BA0"],
        edge: "rgba(190,60,100,0.45)",
        center: "#C2185B",
        stamen: "#9D174D",
      }),
      weight: 0.26,
      size: [14, 22],
      speed: [20, 40],
      sway: [18, 44],
      spin: 1.2,
      alpha: [0.85, 1],
    },
    {
      // cánh đào rơi lẻ
      sprite: makePetalSprite(dpr, ["#FFD3E0", "#EE6F96"], "rgba(190,60,100,0.4)"),
      weight: 0.24,
      size: [9, 14],
      speed: [16, 34],
      sway: [22, 52],
      spin: 2.2,
      flip: true,
      alpha: [0.8, 1],
    },
    {
      // cánh mai rơi lẻ
      sprite: makePetalSprite(dpr, ["#FFE9A0", "#F2A91C"], "rgba(196,120,20,0.45)"),
      weight: 0.18,
      size: [9, 14],
      speed: [16, 34],
      sway: [22, 52],
      spin: 2.2,
      flip: true,
      alpha: [0.8, 1],
    },
  ];
}

function makeBlossomSprite(dpr, { petal, edge, center, stamen }) {
  const size = Math.round(56 * dpr);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const r = size / 2;
  g.translate(r, r);

  for (let i = 0; i < 5; i += 1) {
    g.save();
    g.rotate((Math.PI * 2 * i) / 5);
    const grad = g.createLinearGradient(0, -r * 0.92, 0, 0);
    grad.addColorStop(0, petal[0]);
    grad.addColorStop(1, petal[1]);
    g.fillStyle = grad;
    g.strokeStyle = edge;
    g.lineWidth = 1.2 * dpr;
    g.beginPath();
    g.moveTo(0, -r * 0.08);
    g.bezierCurveTo(r * 0.42, -r * 0.3, r * 0.34, -r * 0.88, 0, -r * 0.8);
    g.bezierCurveTo(-r * 0.34, -r * 0.88, -r * 0.42, -r * 0.3, 0, -r * 0.08);
    g.fill();
    g.stroke();
    g.restore();
  }

  // nhụy
  g.fillStyle = center;
  g.beginPath();
  g.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = stamen;
  g.lineWidth = 1 * dpr;
  for (let i = 0; i < 8; i += 1) {
    const a = (Math.PI * 2 * i) / 8;
    g.beginPath();
    g.moveTo(Math.cos(a) * r * 0.14, Math.sin(a) * r * 0.14);
    g.lineTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
    g.stroke();
    g.beginPath();
    g.arc(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, r * 0.035, 0, Math.PI * 2);
    g.fillStyle = "#FDE68A";
    g.fill();
  }
  return c;
}

function makePetalSprite(dpr, colors, edge) {
  const size = Math.round(32 * dpr);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const r = size / 2;
  g.translate(r, r);
  const grad = g.createLinearGradient(0, -r, 0, r);
  grad.addColorStop(0, colors[0]);
  grad.addColorStop(1, colors[1]);
  g.fillStyle = grad;
  g.strokeStyle = edge;
  g.lineWidth = 1 * dpr;
  g.beginPath();
  g.moveTo(0, r * 0.85);
  g.bezierCurveTo(r * 0.75, r * 0.3, r * 0.6, -r * 0.75, 0, -r * 0.62);
  g.bezierCurveTo(-r * 0.6, -r * 0.75, -r * 0.75, r * 0.3, 0, r * 0.85);
  g.fill();
  g.stroke();
  return c;
}

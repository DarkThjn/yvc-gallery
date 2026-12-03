"use client";

import { useEffect, useRef, useState } from "react";
import { isChristmasActive } from "@/lib/season";

const SNOW_PREF_KEY = "yvc-snow";

// Tuyết rơi + nút bật/tắt. Chỉ hiển thị khi <html data-season="christmas">.
export default function ChristmasSeason() {
  const [active, setActive] = useState(false);
  const [snowOn, setSnowOn] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setActive(isChristmasActive());
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    try {
      if (window.localStorage.getItem(SNOW_PREF_KEY) === "off") setSnowOn(false);
    } catch {
      // Bộ nhớ có thể bị chặn ở chế độ riêng tư.
    }
  }, []);

  if (!active || reducedMotion) return null;

  function toggleSnow() {
    const next = !snowOn;
    setSnowOn(next);
    try {
      window.localStorage.setItem(SNOW_PREF_KEY, next ? "on" : "off");
    } catch {
      // bỏ qua
    }
  }

  return (
    <>
      {snowOn && <Snowfall />}
      <button
        type="button"
        onClick={toggleSnow}
        className="xmas-snow-toggle"
        aria-pressed={snowOn}
        title={snowOn ? "Tắt tuyết" : "Bật tuyết"}
        aria-label={snowOn ? "Tắt hiệu ứng tuyết rơi" : "Bật hiệu ứng tuyết rơi"}
      >
        <span aria-hidden="true">❄</span>
      </button>
    </>
  );
}

function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dotSprite = makeDotSprite(dpr);
    const crystalSprite = makeCrystalSprite(dpr);

    let width = 0;
    let height = 0;
    let flakes = [];
    let frame = 0;
    let last = performance.now();

    function makeFlake(randomY) {
      const crystal = Math.random() < 0.16;
      return {
        crystal,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20,
        size: crystal ? 13 + Math.random() * 9 : 5 + Math.random() * 6,
        speed: crystal ? 18 + Math.random() * 18 : 22 + Math.random() * 40,
        sway: 10 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.8,
        angle: Math.random() * Math.PI,
        alpha: 0.7 + Math.random() * 0.3,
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
      const count = Math.round(Math.min(80, Math.max(22, width / 16)));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    }

    function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt * 0.9;
        f.angle += f.spin * dt;
        const x = f.x + Math.sin(f.phase) * f.sway;

        if (f.y > height + 20) Object.assign(f, makeFlake(false));

        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          ctx.save();
          ctx.translate(x, f.y);
          ctx.rotate(f.angle);
          ctx.drawImage(crystalSprite, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(dotSprite, x - f.size / 2, f.y - f.size / 2, f.size, f.size);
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
  }, []);

  return <canvas ref={canvasRef} className="xmas-snow-canvas" aria-hidden="true" />;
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

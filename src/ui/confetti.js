import { el } from "./dom.js";

const COLORS = ["#286983", "#d7827e", "#ea9d34", "#56949f", "#907aa9", "#28663a"];

/**
 * Menjalankan efek konfeti ringan pada <canvas> murni tanpa pustaka eksternal.
 * @param {number} [particleCount]
 */
export function launchConfetti(particleCount = 72) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = el("canvas", {
    data: { ui: "confetti-canvas" },
    attrs: { "aria-hidden": "true" },
  });
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.append(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const originX = canvas.width * 0.5;
  const originY = canvas.height * 0.62;
  const particles = Array.from({ length: particleCount }, (_, idx) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
    const speed = 5 + Math.random() * 8;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 5,
      color: COLORS[idx % COLORS.length],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      life: 1,
    };
  });

  const step = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = 0;

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.rot += p.vrot;
      p.life -= 0.015;
      if (p.life <= 0) continue;
      alive += 1;
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (alive > 0) {
      requestAnimationFrame(step);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(step);
}

/* ============================================================
   particles.js — red de partículas en canvas (fondo + fallback
   visual cuando no hay imágenes IA). Se pausa fuera de pantalla.
   ============================================================ */
function initParticles(canvasId, opts) {
  var canvas = document.getElementById(canvasId);
  if (!canvas) return;
  opts = opts || {};
  var ctx = canvas.getContext("2d");
  var parent = canvas.parentElement;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var density = opts.density || 14000;   // px² por partícula
  var maxDist = opts.maxDist || 130;
  var color = opts.color || "148, 180, 255";
  var dots = [];
  var running = false;
  var rafId = null;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    var w = parent.clientWidth, h = parent.clientHeight;
    canvas.width = w * DPR; canvas.height = h * DPR;
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var target = Math.min(110, Math.floor((w * h) / density));
    dots = [];
    for (var i = 0; i < target; i++) {
      dots.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.6
      });
    }
  }

  function step() {
    if (!running) return;
    var w = parent.clientWidth, h = parent.clientHeight;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      d.x += d.vx; d.y += d.vy;
      if (d.x < -10) d.x = w + 10; if (d.x > w + 10) d.x = -10;
      if (d.y < -10) d.y = h + 10; if (d.y > h + 10) d.y = -10;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + color + ", 0.55)";
      ctx.fill();
    }
    for (var a = 0; a < dots.length; a++) {
      for (var b = a + 1; b < dots.length; b++) {
        var dx = dots[a].x - dots[b].x, dy = dots[a].y - dots[b].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          ctx.beginPath();
          ctx.moveTo(dots[a].x, dots[a].y);
          ctx.lineTo(dots[b].x, dots[b].y);
          ctx.strokeStyle = "rgba(" + color + ", " + (0.16 * (1 - dist / maxDist)) + ")";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    rafId = requestAnimationFrame(step);
  }

  function start() { if (!running) { running = true; rafId = requestAnimationFrame(step); } }
  function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); }

  resize();
  window.addEventListener("resize", function () { resize(); });

  if (reduced) {
    // un solo cuadro estático: textura sutil sin movimiento
    running = true; step(); running = false;
    return;
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? start() : stop(); });
    }, { threshold: 0.05 }).observe(parent);
  } else {
    start();
  }
}

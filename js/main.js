/* ============================================================
   main.js — arranque: registra plugins, genera el DOM dinámico,
   carga fondos con fallback, crea el smoother y lanza todo.
   ============================================================ */
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fmtMX = new Intl.NumberFormat("es-MX");

  gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin);

  /* ---------- DOM dinámico desde OLIST ---------- */
  function buildDynamicDOM() {
    // Inventario de datasets (S2)
    var inv = document.getElementById("inventario-grid");
    if (inv) {
      OLIST.inventario.forEach(function (d) {
        var card = document.createElement("div");
        card.className = "card inv-card";
        card.innerHTML =
          '<span class="num" data-count="' + d.filas + '">0</span>' +
          '<span class="inv-name">' + d.nombre + '</span>' +
          '<span class="inv-cols">' + d.cols + " columnas · " + fmtMX.format(d.filas) + " filas</span>";
        inv.appendChild(card);
      });
    }
    // Sesgos (S4)
    var sg = document.getElementById("sesgos-grid");
    if (sg) {
      OLIST.etica.sesgos.forEach(function (s) {
        var card = document.createElement("div");
        card.className = "card bias-card";
        card.innerHTML = "<h4>" + s.tipo + "</h4><p>" + s.desc + "</p>";
        sg.appendChild(card);
      });
    }
    // Manifiesto anti-drift (S5)
    var dl = document.getElementById("drift-list");
    if (dl) {
      OLIST.plataforma.antiDrift.forEach(function (a) {
        var li = document.createElement("li");
        li.className = "drift-item";
        li.innerHTML =
          "<span>" + a.archivo + "</span>" +
          '<span><span class="drift-rows">' + fmtMX.format(a.filas) + ' filas</span> <span class="drift-ok">✓</span></span>';
        dl.appendChild(li);
      });
    }
  }

  /* ---------- Fondos IA con fallback a gradientes ---------- */
  function loadBackgrounds() {
    document.querySelectorAll("[data-bg]").forEach(function (panel) {
      var src = panel.getAttribute("data-bg");
      var probe = new Image();
      probe.onload = function () {
        var layer = document.createElement("div");
        layer.className = "bg-img";
        layer.style.backgroundImage = "url('" + src + "')";
        panel.insertBefore(layer, panel.firstChild);
        requestAnimationFrame(function () { layer.classList.add("is-loaded"); });
      };
      probe.src = src;   // si falla, no pasa nada: queda el gradient mesh
    });
  }

  /* ---------- QR del cierre (si existe el archivo) ---------- */
  function loadQR() {
    var wrap = document.getElementById("qr-wrap");
    if (!wrap) return;
    var img = new Image();
    img.alt = "Código QR hacia olist-analytics.vercel.app";
    img.onload = function () { wrap.appendChild(img); wrap.classList.add("has-qr"); };
    img.src = "assets/img/qr.svg";
  }

  /* ---------- Dot-nav: estado activo + clic ---------- */
  function initDotNav(smoother) {
    var dots = {};
    document.querySelectorAll(".dot").forEach(function (d) {
      dots[d.getAttribute("data-dot")] = d;
      d.addEventListener("click", function (ev) {
        ev.preventDefault();
        var target = document.querySelector(d.getAttribute("href"));
        if (!target) return;
        if (smoother) { smoother.scrollTo(target, true, "top top"); }
        else { target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); }
      });
    });
    var sections = ["hero", "negocio", "datos", "proteccion", "etica", "linaje", "cierre"];
    if ("IntersectionObserver" in window) {
      var visible = {};
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { visible[e.target.id] = e.intersectionRatio; });
        var best = null, bestR = 0;
        sections.forEach(function (id) {
          if ((visible[id] || 0) > bestR) { bestR = visible[id]; best = id; }
        });
        if (best) {
          Object.keys(dots).forEach(function (k) { dots[k].classList.toggle("is-active", k === best); });
        }
      }, { threshold: [0, 0.12, 0.3, 0.6] });
      sections.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) io.observe(el);
      });
    }
  }

  /* ---------- Modo estático (prefers-reduced-motion) ---------- */
  function staticFallback() {
    document.body.classList.add("reduced-motion");
    // counters al valor final
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var decimals = parseInt(el.dataset.decimals || "0", 10);
      var fmt = new Intl.NumberFormat("es-MX", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      el.textContent = (el.dataset.prefix || "") + fmt.format(parseFloat(el.dataset.count)) + (el.dataset.suffix || "");
    });
    var geo = document.getElementById("geo-collapse");
    if (geo) geo.textContent = fmtMX.format(OLIST.limpieza.geoDespues);
    document.querySelectorAll(".drift-ok").forEach(function (el) { el.style.opacity = 1; });
    Charts.mountAll();
  }

  /* ---------- Boot ---------- */
  function boot() {
    buildDynamicDOM();
    loadBackgrounds();
    loadQR();

    var smoother = null;
    if (!reduced) {
      document.body.classList.add("js-anim");
      smoother = ScrollSmoother.create({
        wrapper: "#smooth-wrapper", content: "#smooth-content",
        smooth: 1.15, effects: false, normalizeScroll: true
      });
    }

    initParticles("particles-hero");
    initParticles("particles-cierre", { color: "126, 231, 210", density: 17000 });
    initParticles("particles-geo", { color: "94, 234, 212", density: 20000, maxDist: 110 });

    if (reduced) {
      staticFallback();
    } else {
      // esperar las fuentes para que SplitText mida bien
      document.fonts.ready.then(function () { initAnimations(); });
    }
    initDotNav(smoother);
    window.addEventListener("resize", Charts.resizeDebounced);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

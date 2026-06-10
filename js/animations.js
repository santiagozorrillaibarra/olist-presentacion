/* ============================================================
   animations.js — toda la coreografía de scroll (GSAP).
   main.js llama initAnimations() después de crear el smoother
   y de generar el DOM dinámico.
   ============================================================ */
function initAnimations() {

  /* ---------- 0 · Barra de progreso global ---------- */
  gsap.to("#progress-fill", {
    scaleX: 1, ease: "none",
    scrollTrigger: { trigger: "#smooth-content", start: "top top", end: "bottom bottom", scrub: 0.4 }
  });

  /* ---------- 1 · Hero ---------- */
  var heroTitle = document.getElementById("hero-title");
  if (heroTitle) {
    // el <em> lleva gradiente con background-clip:text, que se rompe si se
    // parte en caracteres → se ignora en el split y se anima como bloque
    var split = new SplitText(heroTitle, { type: "chars", ignore: "em" });
    gsap.set(heroTitle, { visibility: "visible" });
    gsap.from(split.chars, {
      autoAlpha: 0, y: 60, rotateX: -50, filter: "blur(8px)",
      duration: 1.05, stagger: 0.025, ease: "power3.out", delay: 0.15
    });
    gsap.from(heroTitle.querySelector("em"), {
      autoAlpha: 0, y: 44, filter: "blur(10px)",
      duration: 1.1, ease: "power3.out", delay: 0.65
    });
  }
  gsap.from(".hero-kicker, .hero-sub", { autoAlpha: 0, y: 24, duration: 1, delay: 0.5, stagger: 0.2, ease: "power2.out" });
  gsap.from(".hero .hstat", { autoAlpha: 0, y: 30, duration: 0.9, delay: 0.9, stagger: 0.12, ease: "power2.out" });
  gsap.to(".hero-inner", {
    yPercent: -14, autoAlpha: 0.25, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
  });

  /* ---------- 2 · Counters genéricos [data-count] ---------- */
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseFloat(el.dataset.count);
    var decimals = parseInt(el.dataset.decimals || "0", 10);
    var prefix = el.dataset.prefix || "";
    var suffix = el.dataset.suffix || "";
    var fmt = new Intl.NumberFormat("es-MX", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    var obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: "top 90%", once: true,
      onEnter: function () {
        gsap.to(obj, {
          v: target, duration: target >= 10000 ? 2.4 : 1.6, ease: "power2.out",
          onUpdate: function () { el.textContent = prefix + fmt.format(obj.v) + suffix; },
          onComplete: function () { el.textContent = prefix + fmt.format(target) + suffix; }
        });
      }
    });
  });

  /* ---------- 3 · Reveals genéricos ---------- */
  document.querySelectorAll(".reveal").forEach(function (el) {
    gsap.from(el, {
      autoAlpha: 0, y: 34, duration: 0.95, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true }
    });
  });
  document.querySelectorAll(".reveal-stagger").forEach(function (parent) {
    gsap.from(parent.children, {
      autoAlpha: 0, y: 40, duration: 0.85, stagger: 0.12, ease: "power2.out",
      scrollTrigger: { trigger: parent, start: "top 84%", once: true }
    });
  });

  /* ---------- 4 · Tesis: cadena con pin + scrub ---------- */
  var chain = document.getElementById("chain");
  if (chain) {
    var nodes = chain.querySelectorAll(".chain-node");
    var links = chain.querySelectorAll(".chain-link .chain-path");
    var tlChain = gsap.timeline({
      scrollTrigger: { trigger: "#tesis", start: "top top", end: "+=1900", pin: true, scrub: 0.6 }
    });
    nodes.forEach(function (node, i) {
      tlChain.fromTo(node, { autoAlpha: 0.25, scale: 0.92, y: 18 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "power2.out" }, i * 1.05);
      tlChain.to(node.querySelector(".icon"), {
        color: i === nodes.length - 1 ? "#EF4444" : "#F59E0B", duration: 0.3
      }, i * 1.05 + 0.2);
      tlChain.to(node, {
        borderColor: i === nodes.length - 1 ? "rgba(239,68,68,0.8)" : "rgba(245,158,11,0.7)",
        boxShadow: i === nodes.length - 1 ? "0 0 30px rgba(239,68,68,0.25)" : "0 0 26px rgba(245,158,11,0.18)",
        duration: 0.3
      }, i * 1.05 + 0.2);
      if (links[i]) {
        tlChain.fromTo(links[i], { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.6, ease: "none" }, i * 1.05 + 0.55);
      }
    });
    tlChain.from(".tesis-footnote", { autoAlpha: 0, y: 20, duration: 0.6 }, ">-0.1");
  }

  /* ---------- 5 · Gráficas: montaje perezoso ---------- */
  document.querySelectorAll("[data-chart]").forEach(function (el) {
    ScrollTrigger.create({
      trigger: el, start: "top 84%", once: true,
      onEnter: function () { Charts.mount(el); }
    });
  });

  /* ---------- 6 · Brasil: contorno dibujado ---------- */
  if (document.getElementById("brasil-outline")) {
    gsap.from("#brasil-outline", {
      drawSVG: "0%", duration: 2.2, ease: "power1.inOut",
      scrollTrigger: { trigger: "#brasil-svg", start: "top 80%", once: true }
    });
    gsap.from("#brasil-svg .bdot, #brasil-svg .blabel", {
      autoAlpha: 0, scale: 0.4, transformOrigin: "center", duration: 0.5, stagger: 0.1, delay: 1.1,
      scrollTrigger: { trigger: "#brasil-svg", start: "top 80%", once: true }
    });
  }

  /* ---------- 7 · Matriz de riesgo ---------- */
  document.querySelectorAll(".risk-matrix").forEach(function (m) {
    gsap.from(m.querySelectorAll("[data-risk]"), {
      autoAlpha: 0, scale: 0.6, y: 16, duration: 0.55, stagger: 0.14, ease: "back.out(1.7)",
      scrollTrigger: { trigger: m, start: "top 82%", once: true }
    });
  });

  /* ---------- 8 · Checklists: palomitas dibujadas ---------- */
  document.querySelectorAll("[data-checklist]").forEach(function (list) {
    var items = list.querySelectorAll("li");
    var paths = list.querySelectorAll(".check-path");
    var tl = gsap.timeline({
      scrollTrigger: { trigger: list, start: "top 84%", once: true }
    });
    tl.from(items, { autoAlpha: 0, x: -22, duration: 0.5, stagger: 0.15, ease: "power2.out" }, 0)
      .from(paths, { drawSVG: "0%", duration: 0.45, stagger: 0.15, ease: "power1.inOut" }, 0.25);
  });

  /* ---------- 9 · Colapso de geolocalización (pin + scrub) ---------- */
  var geoNum = document.getElementById("geo-collapse");
  if (geoNum) {
    var GEO_FROM = OLIST.limpieza.geoAntes, GEO_TO = OLIST.limpieza.geoDespues;
    var fmtGeo = new Intl.NumberFormat("es-MX");
    var geo = { p: 0 };
    var tlGeo = gsap.timeline({
      scrollTrigger: { trigger: "#geo-pin", start: "top top", end: "+=1600", pin: true, scrub: 0.5 }
    });
    tlGeo.to(geo, {
      p: 1, duration: 3, ease: "none",
      onUpdate: function () {
        // interpolación logarítmica: el colapso se siente exponencial
        var v = GEO_FROM * Math.pow(GEO_TO / GEO_FROM, geo.p);
        geoNum.textContent = fmtGeo.format(Math.round(v));
      }
    }, 0);
    tlGeo.to(geoNum, { scale: 0.82, transformOrigin: "center", duration: 3, ease: "power1.inOut" }, 0);
    tlGeo.to("#geo-stamp", { autoAlpha: 1, scale: 1, rotate: -4, duration: 0.7, ease: "back.out(2.2)" }, 2.45);
  }

  /* ---------- 10 · Pipeline de limpieza ---------- */
  var pipeline = document.getElementById("pipeline");
  if (pipeline) {
    gsap.from("#pipe-line", {
      drawSVG: "0%", ease: "none",
      scrollTrigger: { trigger: pipeline, start: "top 75%", end: "bottom 70%", scrub: 0.5 }
    });
    pipeline.querySelectorAll(".pipe-step").forEach(function (step) {
      gsap.from(step, {
        autoAlpha: 0, x: 36, duration: 0.7, ease: "power2.out",
        scrollTrigger: { trigger: step, start: "top 82%", once: true }
      });
      gsap.from(step.querySelector(".pipe-dot"), {
        scale: 0, transformOrigin: "center", duration: 0.45, ease: "back.out(3)",
        scrollTrigger: { trigger: step, start: "top 82%", once: true }
      });
    });
  }

  /* ---------- 11 · Diagrama de joins ---------- */
  var joinSvg = document.getElementById("join-svg");
  if (joinSvg) {
    var tlJoin = gsap.timeline({
      scrollTrigger: { trigger: joinSvg, start: "top 78%", once: true }
    });
    tlJoin.from(joinSvg.querySelectorAll(".join-box"), {
      autoAlpha: 0, scale: 0.7, transformOrigin: "center", duration: 0.5, stagger: 0.1, ease: "back.out(1.8)"
    }, 0)
      .from(joinSvg.querySelectorAll(".join-arrow"), {
        drawSVG: "0%", duration: 0.55, stagger: 0.12, ease: "power1.inOut"
      }, 0.4);
  }

  /* ---------- 12 · Bóveda: 7 pasos con pin ---------- */
  var vault = document.getElementById("vault-pin");
  if (vault) {
    var steps = vault.querySelectorAll(".vault-step");
    var vpDots = vault.querySelectorAll(".vp-dot");
    var STEP_LEN = 1.0, FADE = 0.32;
    var tlVault = gsap.timeline({
      scrollTrigger: {
        trigger: vault, start: "top top",
        end: "+=" + (steps.length * 620), pin: true, scrub: 0.5
      }
    });
    steps.forEach(function (step, i) {
      var t0 = i * STEP_LEN;
      tlVault.fromTo(step, { autoAlpha: 0, y: 46, scale: 0.97 },
        { autoAlpha: 1, y: 0, scale: 1, duration: FADE, ease: "power2.out" }, t0);
      if (i < steps.length - 1) {
        tlVault.to(step, { autoAlpha: 0, y: -42, scale: 0.97, duration: FADE, ease: "power2.in" }, t0 + STEP_LEN - FADE);
      }
      tlVault.to(vpDots[i], { backgroundColor: "#A78BFA", scale: 1.35, duration: 0.12 }, t0);
      if (i > 0) tlVault.to(vpDots[i - 1], { backgroundColor: "rgba(255,255,255,0.15)", scale: 1, duration: 0.12 }, t0);
    });

    // enmascaramiento en vivo (loop mientras la bóveda está en pantalla)
    var scrambleEl = document.getElementById("scramble-id");
    if (scrambleEl) {
      var realId = scrambleEl.getAttribute("data-scramble");
      var shortId = realId.slice(0, 12) + "…" + realId.slice(-4);
      var HEX = "0123456789abcdef";
      var scrambleTimer = null, scrambleRAF = null;
      function scrambleOnce() {
        var start = performance.now(), DUR = 1700;
        function frame(now) {
          var p = Math.min(1, (now - start) / DUR);
          var out = "";
          for (var i = 0; i < shortId.length; i++) {
            var ch = shortId[i];
            if (ch === "…") { out += ch; continue; }
            var lockAt = (i / shortId.length) * 0.75;
            if (i >= shortId.length - 4 || p < lockAt) {
              out += (p < lockAt) ? HEX[(Math.random() * 16) | 0] : ch;
            } else {
              out += "█";
            }
          }
          scrambleEl.textContent = out;
          if (p < 1) { scrambleRAF = requestAnimationFrame(frame); }
        }
        scrambleRAF = requestAnimationFrame(frame);
      }
      ScrollTrigger.create({
        trigger: vault, start: "top bottom", end: "bottom top",
        onEnter: function () { scrambleOnce(); scrambleTimer = setInterval(scrambleOnce, 3600); },
        onEnterBack: function () { scrambleOnce(); scrambleTimer = setInterval(scrambleOnce, 3600); },
        onLeave: function () { clearInterval(scrambleTimer); cancelAnimationFrame(scrambleRAF); },
        onLeaveBack: function () { clearInterval(scrambleTimer); cancelAnimationFrame(scrambleRAF); }
      });
    }
  }

  /* ---------- 13 · Balanza de la justicia ---------- */
  if (document.getElementById("balanza-rot")) {
    gsap.fromTo("#balanza-rot", { rotation: -8, svgOrigin: "150 30" },
      { rotation: 0, svgOrigin: "150 30", ease: "none",
        scrollTrigger: { trigger: "#balanza", start: "top 88%", end: "center 45%", scrub: 0.6 } });
  }

  /* ---------- 14 · Linaje: paneo horizontal con pin ---------- */
  var lineagePin = document.getElementById("linaje-pin");
  var lineageTrack = document.getElementById("lineage-track");
  if (lineagePin && lineageTrack) {
    var buildLineage = function () {
      var distance = lineageTrack.scrollWidth - window.innerWidth;
      if (distance <= 40) return;   // pantallas anchas o móvil: sin pin
      var tlLin = gsap.timeline({
        scrollTrigger: {
          trigger: lineagePin, start: "top top",
          end: "+=" + (distance + 400), pin: true, scrub: 0.6,
          invalidateOnRefresh: true
        }
      });
      tlLin.to(lineageTrack, { x: function () { return -(lineageTrack.scrollWidth - window.innerWidth); }, ease: "none", duration: 10 }, 0);
      tlLin.fromTo("#lineage-path", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", duration: 10 }, 0);
      gsap.utils.toArray(".lstage").forEach(function (st, i) {
        tlLin.from(st, { autoAlpha: 0.15, y: 44, scale: 0.94, duration: 1.1, ease: "power2.out" }, i * 1.55);
      });
    };
    buildLineage();
  }

  /* ---------- 15 · Anti-drift: verificación en cascada ---------- */
  var driftList = document.getElementById("drift-list");
  if (driftList) {
    var tlDrift = gsap.timeline({
      scrollTrigger: { trigger: driftList, start: "top 80%", once: true }
    });
    driftList.querySelectorAll(".drift-item").forEach(function (item, i) {
      tlDrift.from(item, { autoAlpha: 0, x: -18, duration: 0.4, ease: "power2.out" }, i * 0.28)
        .to(item.querySelector(".drift-ok"), { opacity: 1, duration: 0.18 }, i * 0.28 + 0.3)
        .fromTo(item, { borderColor: "rgba(45,212,191,0.7)" }, { borderColor: "rgba(255,255,255,0.09)", duration: 0.5 }, i * 0.28 + 0.3);
    });
    tlDrift.from("#drift-verdict", { autoAlpha: 0, y: 16, duration: 0.55, ease: "power2.out" }, ">-0.1")
      .from("#drift-verdict .check-path", { drawSVG: "0%", duration: 0.4 }, "<0.1");
  }

  /* ---------- 16 · Cierre: cadena resuelta ---------- */
  var chainSolved = document.getElementById("chain-solved");
  if (chainSolved) {
    var tlEnd = gsap.timeline({
      scrollTrigger: { trigger: chainSolved, start: "top 78%", once: true }
    });
    tlEnd.from(chainSolved.querySelectorAll(".chain-node"), {
      autoAlpha: 0, y: 26, duration: 0.55, stagger: 0.16, ease: "power2.out"
    }, 0)
      .from(chainSolved.querySelectorAll(".chain-path"), { drawSVG: "0%", duration: 0.45, stagger: 0.16 }, 0.25)
      .from(chainSolved.querySelectorAll(".cut-badge"), {
        autoAlpha: 0, scale: 0.3, duration: 0.5, stagger: 0.2, ease: "back.out(2.5)"
      }, 0.8);
  }

  ScrollTrigger.refresh();
}

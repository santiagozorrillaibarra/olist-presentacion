/* ============================================================
   charts.js — fábricas ECharts con init perezoso.
   animations.js llama Charts.mount(el) cuando el contenedor
   entra al viewport; aquí solo se define QUÉ se dibuja.
   ============================================================ */
var Charts = (function () {
  var instances = [];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- base compartida (tema oscuro) ---------- */
  var C = {
    text: "#9AA7BD", strong: "#F2F5FA",
    axis: "rgba(255,255,255,0.12)", split: "rgba(255,255,255,0.07)",
    blue: "#3B82F6", blue2: "#60A5FA", teal: "#2DD4BF",
    amber: "#F59E0B", red: "#EF4444", violet: "#A78BFA"
  };
  var fmtMX = new Intl.NumberFormat("es-MX");

  function base(extra) {
    return Object.assign({
      backgroundColor: "transparent",
      textStyle: { fontFamily: "Inter, system-ui, sans-serif", color: C.text },
      animationDuration: reduced ? 0 : 1300,
      animationEasing: "cubicOut",
      grid: { left: 8, right: 18, top: 28, bottom: 8, containLabel: true }
    }, extra || {});
  }
  function catAxis(data) {
    return { type: "category", data: data,
      axisLine: { lineStyle: { color: C.axis } }, axisTick: { show: false },
      axisLabel: { color: C.text, fontSize: 12 } };
  }
  function valAxis(opts) {
    return Object.assign({ type: "value",
      axisLine: { show: false }, axisTick: { show: false },
      splitLine: { lineStyle: { color: C.split } },
      axisLabel: { color: C.text, fontSize: 11 } }, opts || {});
  }
  function grad(c1, c2) {
    return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: c1 }, { offset: 1, color: c2 }]);
  }
  function gradH(c1, c2) {
    return new echarts.graphic.LinearGradient(0, 0, 1, 0, [
      { offset: 0, color: c1 }, { offset: 1, color: c2 }]);
  }

  /* ---------- fábricas ---------- */
  var factories = {

    /* Reseña promedio: a tiempo vs tarde */
    resenas: function () {
      var d = OLIST.descriptivo;
      return base({
        xAxis: catAxis(["Llega a tiempo", "Llega tarde"]),
        yAxis: valAxis({ max: 5, name: "estrellas", nameTextStyle: { color: C.text } }),
        series: [{
          type: "bar", barWidth: "44%",
          data: [
            { value: d.resenaPuntual, itemStyle: { color: grad("#5EEAD4", C.teal) } },
            { value: d.resenaTarde,  itemStyle: { color: grad("#FBBF24", C.amber) } }
          ],
          itemStyle: { borderRadius: [8, 8, 0, 0] },
          label: { show: true, position: "top", color: C.strong,
            fontFamily: "Space Grotesk", fontSize: 22, fontWeight: 700,
            formatter: function (p) { return p.value.toFixed(2) + " ★"; } }
        }]
      });
    },

    /* % de reseñas malas (≤2★) */
    malas: function () {
      var d = OLIST.descriptivo;
      return base({
        xAxis: catAxis(["Llega a tiempo", "Llega tarde"]),
        yAxis: valAxis({ max: 70, axisLabel: { formatter: "{value}%" , color: C.text, fontSize: 11 } }),
        series: [{
          type: "bar", barWidth: "44%",
          data: [
            { value: d.pctMala_puntual, itemStyle: { color: grad("#5EEAD4", C.teal) } },
            { value: d.pctMala_tarde,  itemStyle: { color: grad("#F87171", C.red) } }
          ],
          itemStyle: { borderRadius: [8, 8, 0, 0] },
          label: { show: true, position: "top", color: C.strong,
            fontFamily: "Space Grotesk", fontSize: 22, fontWeight: 700,
            formatter: function (p) { return p.value.toFixed(1) + "%"; } }
        }]
      });
    },

    /* Curva de Lorenz (concentración del GMV) */
    lorenz: function () {
      var pts = OLIST.descriptivo.lorenz;
      return base({
        tooltip: { trigger: "axis",
          backgroundColor: "#0B1020", borderColor: "rgba(255,255,255,0.15)",
          textStyle: { color: C.strong, fontSize: 12 },
          formatter: function (ps) {
            var p = ps[0];
            return "El <b>" + p.value[0] + "%</b> de los vendedores<br>concentra el <b>" + p.value[1] + "%</b> de las ventas";
          } },
        xAxis: valAxis({ type: "value", max: 100, axisLabel: { formatter: "{value}%", color: C.text, fontSize: 11 },
          name: "% vendedores", nameLocation: "middle", nameGap: 26, nameTextStyle: { color: C.text } }),
        yAxis: valAxis({ max: 100, axisLabel: { formatter: "{value}%", color: C.text, fontSize: 11 },
          name: "% ventas", nameTextStyle: { color: C.text } }),
        series: [
          { type: "line", data: [[0, 0], [100, 100]], showSymbol: false, silent: true,
            lineStyle: { color: "rgba(255,255,255,0.25)", type: "dashed", width: 1.5 } },
          { type: "line", data: pts, smooth: 0.35, showSymbol: false,
            lineStyle: { color: C.blue2, width: 3.5 },
            areaStyle: { color: grad("rgba(96,165,250,0.34)", "rgba(96,165,250,0.02)") },
            markPoint: { symbol: "circle", symbolSize: 9,
              itemStyle: { color: C.amber },
              label: { color: C.strong, fontSize: 12, fontWeight: 600,
                formatter: "Gini 0.792", position: "left", distance: 12 },
              data: [{ coord: [17.6, 80] }] }
          }
        ]
      });
    },

    /* Peores estados por % de retraso */
    estados: function () {
      var e = OLIST.descriptivo.peoresEstados.slice().reverse();
      return base({
        xAxis: valAxis({ max: 24, axisLabel: { formatter: "{value}%", color: C.text, fontSize: 11 } }),
        yAxis: catAxis(e.map(function (s) { return s.nombre + " (" + s.uf + ")"; })),
        series: [{
          type: "bar", barWidth: "55%",
          data: e.map(function (s, i) {
            var hot = i === e.length - 1;
            return { value: s.pctTarde,
              itemStyle: { color: hot ? gradH("#F59E0B", "#EF4444") : gradH("rgba(245,158,11,0.35)", "rgba(245,158,11,0.75)") } };
          }),
          itemStyle: { borderRadius: [0, 8, 8, 0] },
          label: { show: true, position: "right", color: C.strong,
            fontFamily: "Space Grotesk", fontWeight: 700,
            formatter: function (p) { return p.value.toFixed(1) + "%"; } },
          markLine: { silent: true, symbol: "none",
            lineStyle: { color: C.teal, type: "dashed" },
            label: { color: C.teal, fontSize: 11, formatter: "promedio 6.77%" },
            data: [{ xAxis: 6.77 }] }
        }]
      });
    },

    /* Gauges de AUC */
    gaugeA: function () { return gaugeAUC(OLIST.motores.A.auc, C.red); },
    gaugeB: function () { return gaugeAUC(OLIST.motores.B.auc, C.amber); },

    /* Importancia de variables del Motor B */
    featB: function () {
      var f = OLIST.motores.B.topFeatures.slice().reverse();
      return base({
        xAxis: valAxis({ axisLabel: { color: C.text, fontSize: 11 } }),
        yAxis: catAxis(f.map(function (x) { return x.f; })),
        series: [{
          type: "bar", barWidth: "55%",
          data: f.map(function (x) { return x.imp; }),
          itemStyle: { color: gradH("rgba(245,158,11,0.4)", C.amber), borderRadius: [0, 8, 8, 0] },
          label: { show: true, position: "right", color: C.strong, fontSize: 11,
            formatter: function (p) { return p.value.toFixed(3); } }
        }]
      });
    },

    /* Cascada financiera (miles de R$) */
    waterfall: function () {
      var cats = ["Inversión", "Retención de\nvendedores", "Entregas\nsalvadas", "Eficiencia\noperativa", "Neto año 1"];
      var helper  = [-500, -500, 200, 500, 0];
      var visible = [500, 700, 300, 200, 700];
      var colors  = [C.red, C.teal, C.teal, C.teal, C.blue2];
      var signs   = ["−", "+", "+", "+", "="];
      return base({
        xAxis: catAxis(cats),
        yAxis: valAxis({ axisLabel: { formatter: function (v) { return "R$ " + v + "k"; }, color: C.text, fontSize: 11 } }),
        series: [
          { type: "bar", stack: "w", silent: true,
            itemStyle: { color: "transparent" }, data: helper },
          { type: "bar", stack: "w", barWidth: "52%",
            data: visible.map(function (v, i) { return { value: v, itemStyle: { color: colors[i] } }; }),
            itemStyle: { borderRadius: 6 },
            label: { show: true, position: "top", color: C.strong,
              fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 13,
              formatter: function (p) { return signs[p.dataIndex] + visible[p.dataIndex] + "k"; } },
            markLine: { silent: true, symbol: "none",
              lineStyle: { color: "rgba(255,255,255,0.3)" }, label: { show: false },
              data: [{ yAxis: 0 }] }
          }
        ]
      });
    },

    /* Flujo acumulado / payback */
    payback: function () {
      var meses = [], flujo = [];
      for (var m = 0; m <= 12; m++) { meses.push("M" + m); flujo.push(-500 + 100 * m); }
      return base({
        tooltip: { trigger: "axis",
          backgroundColor: "#0B1020", borderColor: "rgba(255,255,255,0.15)",
          textStyle: { color: C.strong, fontSize: 12 },
          formatter: function (ps) { var p = ps[0]; return p.axisValue + ": <b>R$ " + p.value + "k</b>"; } },
        xAxis: catAxis(meses),
        yAxis: valAxis({ axisLabel: { formatter: function (v) { return v + "k"; }, color: C.text, fontSize: 11 } }),
        series: [{
          type: "line", data: flujo, smooth: 0.25, symbolSize: 6,
          // nota: visualMap + markPoint en la misma serie rompe ECharts;
          // el paso de negativo (ámbar) a positivo (teal) se hace con gradiente
          lineStyle: { width: 3.5, color: gradH(C.amber, C.teal) },
          itemStyle: { color: C.teal },
          areaStyle: { opacity: 0.12, color: gradH(C.amber, C.teal) },
          markLine: { silent: true, symbol: "none",
            lineStyle: { color: "rgba(255,255,255,0.3)", type: "dashed" }, label: { show: false },
            data: [{ yAxis: 0 }] },
          markPoint: { symbolSize: 58,
            itemStyle: { color: C.teal },
            label: { color: "#06231F", fontWeight: 700, fontSize: 11, formatter: "Payback\nmes 5" },
            data: [{ coord: [5, 0] }] }
        }]
      });
    },

    /* Nulos por campo */
    nulos: function () {
      var n = OLIST.nulos.slice().reverse();
      return base({
        xAxis: valAxis({ max: 100, axisLabel: { formatter: "{value}%", color: C.text, fontSize: 11 } }),
        yAxis: catAxis(n.map(function (x) { return x.campo; })),
        series: [{
          type: "bar", barWidth: "55%",
          data: n.map(function (x) {
            var benign = x.pct > 30;   // los textos opcionales de reseña
            return { value: x.pct,
              itemStyle: { color: benign ? gradH("rgba(96,165,250,0.3)", "rgba(96,165,250,0.7)") : gradH("rgba(45,212,191,0.4)", C.teal) } };
          }),
          itemStyle: { borderRadius: [0, 8, 8, 0] },
          label: { show: true, position: "right", color: C.strong, fontSize: 11,
            formatter: function (p) {
              var item = n[p.dataIndex];
              return fmtMX.format(item.n) + " (" + item.pct + "%)";
            } }
        }]
      });
    },

    /* Recall por región con banda de tolerancia (ética) */
    recall: function () {
      var r = OLIST.etica.recallPorRegion;
      var best = Math.max.apply(null, r.map(function (x) { return x.recall; }));
      var lim = +(best - 0.10).toFixed(2);
      return base({
        xAxis: catAxis(r.map(function (x) { return x.region; })),
        yAxis: valAxis({ min: 0.7, max: 1,
          axisLabel: { formatter: function (v) { return (v * 100).toFixed(0) + "%"; }, color: C.text, fontSize: 11 } }),
        series: [{
          type: "bar", barWidth: "48%",
          data: r.map(function (x) { return x.recall; }),
          itemStyle: { color: grad("#C4B5FD", "#7C3AED"), borderRadius: [8, 8, 0, 0] },
          label: { show: true, position: "top", color: C.strong,
            fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 13,
            formatter: function (p) { return (p.value * 100).toFixed(0) + "%"; } },
          markArea: { silent: true,
            itemStyle: { color: "rgba(167,139,250,0.08)" },
            data: [[{ yAxis: lim }, { yAxis: best }]] },
          markLine: { silent: true, symbol: "none",
            lineStyle: { color: C.violet, type: "dashed", width: 2 },
            label: { color: C.violet, fontSize: 11, formatter: "límite: mejor región − 10 pp" },
            data: [{ yAxis: lim }] }
        }]
      });
    }
  };

  function gaugeAUC(value, color) {
    return base({
      series: [{
        type: "gauge", startAngle: 210, endAngle: -30,
        min: 0.5, max: 1, splitNumber: 5,
        radius: "100%", center: ["50%", "62%"],
        progress: { show: true, width: 14,
          itemStyle: { color: gradH(color, "#F2F5FA") } },
        axisLine: { lineStyle: { width: 14, color: [[1, "rgba(255,255,255,0.08)"]] } },
        axisTick: { show: false }, splitLine: { show: false },
        axisLabel: { color: C.text, fontSize: 10, distance: 20 },
        pointer: { show: false },
        anchor: { show: false },
        title: { show: true, offsetCenter: [0, "32%"], color: C.text, fontSize: 13 },
        detail: { valueAnimation: true, offsetCenter: [0, "-8%"],
          color: C.strong, fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 44,
          formatter: function (v) { return v.toFixed(3); } },
        data: [{ value: value, name: "AUC (test)" }]
      }]
    });
  }

  /* ---------- API ---------- */
  function mount(el) {
    var kind = el.getAttribute("data-chart");
    if (!kind || el.__mounted || !factories[kind]) return;
    el.__mounted = true;
    var chart = echarts.init(el, null, { renderer: "canvas" });
    chart.setOption(factories[kind]());
    instances.push(chart);
  }
  function mountAll() {
    document.querySelectorAll("[data-chart]").forEach(mount);
  }
  var resizeTimer = null;
  function resizeDebounced() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      instances.forEach(function (c) { c.resize(); });
    }, 180);
  }

  return { mount: mount, mountAll: mountAll, resizeDebounced: resizeDebounced };
})();

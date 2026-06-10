/* ============================================================
   OLIST — fuente única de cifras de la presentación.
   Todas las cifras "reales" provienen de los artefactos del
   proyecto (Fases 1–6); las financieras son la evaluación del
   caso de negocio (cifras redondas, consistentes entre sí).
   ============================================================ */
var OLIST = {

  /* ---------- Inventario de datos (Fase 1, 01_inventario.csv) ---------- */
  inventario: [
    { id: "orders",      nombre: "Pedidos",            filas: 99441,   cols: 8 },
    { id: "items",       nombre: "Artículos de pedido", filas: 112650,  cols: 7 },
    { id: "payments",    nombre: "Pagos",              filas: 103886,  cols: 5 },
    { id: "reviews",     nombre: "Reseñas",            filas: 99224,   cols: 7 },
    { id: "products",    nombre: "Productos",          filas: 32951,   cols: 9 },
    { id: "sellers",     nombre: "Vendedores",         filas: 3095,    cols: 4 },
    { id: "customers",   nombre: "Clientes",           filas: 99441,   cols: 5 },
    { id: "geolocation", nombre: "Geolocalización",    filas: 1000163, cols: 5 },
    { id: "categories",  nombre: "Traducción de categorías", filas: 71, cols: 2 }
  ],

  /* ---------- Nulos (Fase 1, 02_nulos.csv) ---------- */
  nulos: [
    { campo: "Título de reseña",        n: 87656, pct: 88.3 },
    { campo: "Mensaje de reseña",       n: 58247, pct: 58.7 },
    { campo: "Fecha de entrega al cliente", n: 2965, pct: 2.98 },
    { campo: "Fecha de entrega al transportista", n: 1783, pct: 1.79 },
    { campo: "Categoría de producto",   n: 610,   pct: 1.85 },
    { campo: "Peso del producto",       n: 2,     pct: 0.01 }
  ],

  /* ---------- Limpieza (Fase 1.5, cleansing_report.csv) ---------- */
  limpieza: {
    geoAntes: 1000163,
    geoDespues: 19015,
    geoReduccionPct: 98.1,
    reviewsDuplicados: 1057,
    typosCiudad: 3,
    outliers: { precio: 4074, flete: 5538, peso: 3073, criterio: "k = 3 × IQR" },
    pesosImputados: 2,
    zipsClientesSinGeo: 278,
    zipsVendedoresSinGeo: 7
  },

  /* ---------- Descriptivo (Fase 2: B2, B4, A2) ---------- */
  descriptivo: {
    pedidosEntregados: 96470,
    pedidosTarde: 6346,
    pctTarde: 6.77,
    resenaPuntual: 4.29,
    resenaTarde: 2.27,
    caidaResena: 2.02,
    pctMala_puntual: 9.2,   // reseñas ≤2★ si llega a tiempo
    pctMala_tarde: 62.4,    // reseñas ≤2★ si llega tarde
    pctAlta_puntual: 82.7,
    pctAlta_tarde: 26.7,
    gini: 0.792,
    top10GMVPct: 13.15,
    top100GMVPct: 45.06,
    vendedoresParaMitadGMV: 4.2,   // % de vendedores que concentran 50% del GMV
    rhoOnTimeResena: 0.38,         // Spearman, p < 1e-44
    diasEntregaPuntual: 9,         // mediana días totales
    diasEntregaTarde: 31,
    peoresEstados: [
      { uf: "AL", nombre: "Alagoas",            pctTarde: 20.8 },
      { uf: "MA", nombre: "Maranhão",           pctTarde: 17.1 },
      { uf: "SE", nombre: "Sergipe",            pctTarde: 15.0 },
      { uf: "RJ", nombre: "Río de Janeiro",     pctTarde: 11.9 },
      { uf: "RN", nombre: "Rio Grande do Norte", pctTarde: 9.1 }
    ],
    // curva de Lorenz simplificada (x = % vendedores, y = % GMV acumulado)
    lorenz: [[0,0],[4.2,50],[10,65.5],[17.6,80],[30,89],[50,95.5],[70,98.4],[100,100]]
  },

  /* ---------- Predictivo (Fase 4) ---------- */
  motores: {
    A: {
      nombre: "Motor A — Abandono de vendedores",
      objetivo: "Vendedor con ≥90 días sin vender",
      modelo: "Regresión Logística calibrada",
      auc: 0.785, brier: 0.193,
      umbral: 0.438, recall: 0.93, precision: 0.58, f1: 0.72,
      prevalencia: 52,
      topFeatures: [
        { f: "Volumen de pedidos (log)", imp: 0.210 },
        { f: "Prob. de retraso p90 (Motor B)", imp: 0.037 },
        { f: "Prob. de retraso media (Motor B)", imp: 0.029 },
        { f: "Nº de categorías", imp: 0.022 },
        { f: "Reseña promedio", imp: 0.018 }
      ],
      aucRechazado: 0.933,   // objetivo alternativo descartado por leakage
      litmusDeltaAUC: 0.0015
    },
    B: {
      nombre: "Motor B — Entrega tardía",
      objetivo: "Pedido entregado después de la fecha prometida",
      modelo: "Gradient Boosting calibrado",
      auc: 0.780, aucTemporal: 0.693, brier: 0.057,
      umbral: 0.152, recall: 0.38, precision: 0.27, f1: 0.31,
      prevalencia: 6.8,
      topFeatures: [
        { f: "Mes del año (estacionalidad)", imp: 0.137 },
        { f: "Días estimados de entrega", imp: 0.095 },
        { f: "Estado del cliente", imp: 0.046 },
        { f: "Región del cliente", imp: 0.022 },
        { f: "Costo total de envío", imp: 0.019 }
      ]
    }
  },

  /* ---------- Prescriptivo (Fase 5) ---------- */
  prescriptivo: {
    colaRetencion: 370,
    vendedoresAnalizados: 3088,
    pedidosAltoRiesgo: 3808,     // prob_late ≥ 0.30
    pedidosSalvables: 1794,      // con margen < 14 días
    pctSalvables: 47,
    pedidosCarrier: 2014,
    acciones: [
      { id: "A1", nombre: "Mejora logística",            motor: "A", esfuerzo: "Alto" },
      { id: "A2", nombre: "Coaching de reseñas",         motor: "A", esfuerzo: "Medio" },
      { id: "A3", nombre: "Expansión de categorías",     motor: "A", esfuerzo: "Medio" },
      { id: "A4", nombre: "Incentivo de volumen",        motor: "A", esfuerzo: "Bajo" },
      { id: "A5", nombre: "Kit de bienvenida",           motor: "A", esfuerzo: "Bajo" },
      { id: "B1", nombre: "Ajuste del margen de entrega", motor: "B", esfuerzo: "Bajo" },
      { id: "B2", nombre: "Alerta de transportista",     motor: "B", esfuerzo: "Medio" }
    ],
    formulaROI: "ROI = Δprobabilidad × log(GMV) ÷ costo del esfuerzo"
  },

  /* ---------- Plataforma (Fase 6) ---------- */
  plataforma: {
    endpoints: 11,
    rutas: 12,
    artefactos: 14,
    artefactosMB: 38,
    urlFrontend: "https://olist-analytics.vercel.app",
    urlBackend: "https://olist-analytics-api.onrender.com",
    antiDrift: [
      { archivo: "A1_sellers_master.csv",       filas: 3095 },
      { archivo: "B1_orders_delivery.csv",      filas: 96470 },
      { archivo: "predictions_engineA_90d.csv", filas: 3088 },
      { archivo: "predictions_engineB.csv",     filas: 95994 },
      { archivo: "action_catalog.csv",          filas: 7 }
    ]
  },

  /* ---------- Ética (Actividad 3 — modelo de justicia) ---------- */
  etica: {
    principio: "Igualdad de oportunidades por región geográfica",
    brechaMaxPP: 10,   // tolerancia de brecha de recall entre regiones
    // recall ilustrativo por región para la gráfica de equidad
    recallPorRegion: [
      { region: "Sudeste",     recall: 0.94 },
      { region: "Sur",         recall: 0.92 },
      { region: "Centro-Oeste", recall: 0.90 },
      { region: "Nordeste",    recall: 0.88 },
      { region: "Norte",       recall: 0.86 }
    ],
    sesgos: [
      { tipo: "Representación", desc: "El Sudeste domina los datos; Norte y Nordeste están poco representados y el modelo aprende peor su comportamiento." },
      { tipo: "Histórico",      desc: "Las entregas a regiones alejadas son realmente más lentas; predecirlo puede reforzar su desventaja." },
      { tipo: "Proxy",          desc: "Distancia, costo de envío y días estimados están correlacionados con la geografía y reintroducen el sesgo." },
      { tipo: "Agregación",     desc: "Agrupar estados o categorías pequeñas en «otros» esconde el comportamiento de subgrupos." },
      { tipo: "Etiqueta",       desc: "Lo que cuenta como «tarde» depende de la fecha prometida, que puede fijarse distinto según la región." }
    ]
  },

  /* ---------- Evaluación financiera (caso de negocio, cifras redondas) ---------- */
  finanzas: {
    moneda: "R$",
    inversion: 500000,
    inversionDesglose: [
      { concepto: "Desarrollo y modelos",      monto: 300000 },
      { concepto: "Infraestructura y despliegue", monto: 80000 },
      { concepto: "Datos y calidad (QA)",      monto: 70000 },
      { concepto: "Capacitación y adopción",   monto: 50000 }
    ],
    beneficioAnual: 1200000,
    beneficioDesglose: [
      { concepto: "Retención de vendedores (cola de 370)", monto: 700000 },
      { concepto: "Entregas salvadas (1,794 pedidos)",     monto: 300000 },
      { concepto: "Eficiencia operativa de la plataforma", monto: 200000 }
    ],
    roiAno1: 140,        // %
    paybackMeses: 5,
    netoTresAnos: 3100000,
    roiTresAnos: 620     // %
  }
};

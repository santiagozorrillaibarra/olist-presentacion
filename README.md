# Presentación — Olist Analytics: Del retraso a la retención

Presentación web tipo **scrollytelling** (en español) del proyecto completo de analítica
sobre el marketplace Olist (2016–2018). Cubre la rúbrica académica de 5 secciones:

1. **Caso de negocio** — organización, problema, objetivos, propuesta (2 motores),
   palancas de valor, arquitectura (gap analysis, matriz de riesgo, criterios de
   aceptación, indicadores), evaluación técnica y financiera (casos de uso, inversión,
   ahorros, caso de negocio, reporte ejecutivo).
2. **Calidad de datos** — inventario, nulos, tipos, normalización, duplicados, outliers,
   typos, correlaciones, validaciones custom, unificación con integridad referencial.
3. **Protección de datos** — información sensible, enmascaramiento, pruning, data fabric,
   trimming, encripción, separación de datos.
4. **Ética del uso de datos** — modelo de justicia (igualdad de oportunidades por región),
   métrica (brecha de recall ≤ 10 pp), sesgos, formas de medición y evaluación
   (contenido de la Actividad 3).
5. **Trazabilidad y linaje** — recorrido raw → clean → canónicas → modelos → prescriptivo
   → plataforma, y la validación anti-drift al arranque.

Todas las cifras "de proyecto" provienen de los artefactos reales de las Fases 1–6
(`js/data.js` es la fuente única). Las cifras financieras son la evaluación del caso de
negocio (redondas y consistentes: R$ 500 mil → R$ 1.2 M anuales → ROI 140% → payback 5 meses).

## Cómo verla

**Opción A — doble clic (sin internet, sin instalar nada):**
abre `index.html` en Chrome/Edge. Todo está vendoreado (GSAP, ECharts, fuentes).

**Opción B — servidor local (recomendada para presentar):**

```
# desde la carpeta raíz del proyecto
python -m http.server 8123 --directory Presentacion
# o bien
npx serve Presentacion
```

y visita `http://localhost:8123`.

## Cómo se navega

- **Scroll** = avanzar la narrativa (las secciones con "pin" — tesis, colapso de
  geolocalización, bóveda de protección y linaje — se quedan fijas mientras avanza
  la animación interna; sigue scrolleando).
- Puntos a la derecha = saltar de sección.
- Barra superior = progreso global.
- `prefers-reduced-motion` activado → versión estática accesible.

## Estructura

```
Presentacion/
├── index.html          # markup completo (7 secciones)
├── assets/vendor/      # gsap + plugins, echarts (offline)
├── assets/fonts/       # Space Grotesk + Inter (woff2)
├── assets/img/         # imágenes IA (higgsfield-*.webp) + qr.svg
├── css/                # main.css (tokens/base) + sections.css
└── js/
    ├── data.js         # ← TODAS las cifras (única fuente de verdad)
    ├── charts.js       # fábricas ECharts (init perezoso al hacer scroll)
    ├── animations.js   # GSAP: pins, scrubs, counters, SplitText, DrawSVG
    ├── particles.js    # red de partículas en canvas
    └── main.js         # arranque, DOM dinámico, fallback de fondos
```

**Nota sobre las imágenes IA:** si `assets/img/higgsfield-*.webp` no existen, la página
usa fondos de gradiente + partículas y se ve completa igual (fallback automático).

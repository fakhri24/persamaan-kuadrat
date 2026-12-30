import { el, svgEl } from "./dom.js";
import { appendDoubleArrow } from "./svg-helpers.js";

/**
 * Skema lahan taman baca persegi panjang bebas bocoran variabel.
 * @param {{ selisihLabel: string, luasLabel: string }} config
 * @returns {HTMLElement}
 */
export function buildTamanBacaFigure(config) {
  const figure = el("figure", { data: { ui: "diagram-figure" } });
  const svg = svgEl("svg", {
    viewBox: "0 0 460 250",
    role: "img",
    "aria-label": `Skema lahan taman baca persegi panjang luas ${config.luasLabel}, panjang ${config.selisihLabel} lebih dari lebar`,
  });
  svg.dataset.ui = "diagram-svg";

  const pColor = "var(--color-primary)";
  const pText = "var(--color-primary-text)";

  svg.append(
    svgEl("rect", {
      x: 120,
      y: 78,
      width: 260,
      height: 140,
      rx: 8,
      fill: "var(--color-primary-soft-bg)",
      stroke: pColor,
      "stroke-width": 2.2,
    }),
    svgEl(
      "text",
      {
        x: 250,
        y: 132,
        "text-anchor": "middle",
        fill: pText,
        "font-size": 14,
        "font-weight": 800,
        "letter-spacing": 2,
      },
      "TAMAN BACA",
    ),
    svgEl(
      "text",
      {
        x: 250,
        y: 166,
        "text-anchor": "middle",
        fill: "var(--color-text)",
        "font-size": 21,
        "font-weight": 800,
      },
      `Luas ${config.luasLabel}`,
    ),
  );

  appendDoubleArrow(svg, { x1: 120, y1: 54, x2: 380, y2: 54, color: pColor, head: 8 });
  appendDoubleArrow(svg, { x1: 90, y1: 78, x2: 90, y2: 218, color: pColor, head: 8 });

  svg.append(
    svgEl("rect", {
      x: 208,
      y: 36,
      width: 84,
      height: 22,
      rx: 6,
      fill: "var(--color-surface-subtle)",
    }),
    svgEl(
      "text",
      { x: 250, y: 52, "text-anchor": "middle", fill: pText, "font-size": 15, "font-weight": 700 },
      "panjang",
    ),
    svgEl("rect", {
      x: 76,
      y: 122,
      width: 28,
      height: 52,
      rx: 6,
      fill: "var(--color-surface-subtle)",
    }),
    svgEl(
      "text",
      {
        x: 90,
        y: 148,
        "text-anchor": "middle",
        fill: pText,
        "font-size": 15,
        "font-weight": 700,
        transform: "rotate(-90 90 148)",
      },
      "lebar",
    ),
    svgEl("rect", {
      x: 264,
      y: 6,
      width: 188,
      height: 28,
      rx: 8,
      fill: "var(--color-warn-bg)",
      stroke: "var(--color-warn-border)",
      "stroke-width": 1.3,
    }),
    svgEl(
      "text",
      {
        x: 358,
        y: 24,
        "text-anchor": "middle",
        fill: "var(--color-warn-fg)",
        "font-size": 13,
        "font-weight": 700,
      },
      `${config.selisihLabel} lebih dari lebar`,
    ),
    svgEl("line", {
      x1: 358,
      y1: 34,
      x2: 380,
      y2: 54,
      stroke: "var(--color-warn-border)",
      "stroke-width": 1.5,
    }),
  );

  figure.append(svg);
  return figure;
}

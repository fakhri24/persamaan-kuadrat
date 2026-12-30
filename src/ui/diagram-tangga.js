import { el, svgEl } from "./dom.js";
import { appendDoubleArrow, appendLabelPill } from "./svg-helpers.js";

/**
 * Skema tangga bersandar pada dinding vertikal (segitiga siku-siku, vektor murni).
 * @param {{ panjangTangga: string, tinggiLabel: string, jarakLabel: string }} config
 * @returns {HTMLElement}
 */
export function buildTanggaFigure(config) {
  const figure = el("figure", { data: { ui: "diagram-figure" } });
  const svg = svgEl("svg", {
    viewBox: "0 0 460 292",
    role: "img",
    "aria-label": `Skema tangga panjang ${config.panjangTangga}, tinggi ${config.tinggiLabel}, jarak ${config.jarakLabel}`,
  });
  svg.dataset.ui = "diagram-svg";

  const warn = "var(--color-warn-border)";
  /** @param {number} x1 @param {number} y1 @param {number} x2 @param {number} y2 @param {string} stroke @param {number} width */
  const line = (x1, y1, x2, y2, stroke, width) =>
    svgEl("line", { x1, y1, x2, y2, stroke, "stroke-width": width, "stroke-linecap": "round" });

  svg.append(
    svgEl("rect", {
      x: 60,
      y: 30,
      width: 70,
      height: 205,
      fill: "var(--color-surface)",
      stroke: "var(--color-border)",
      "stroke-width": 1.6,
    }),
    line(130, 24, 130, 235, "var(--color-text)", 2.4),
    line(50, 235, 420, 235, "var(--color-text)", 2.4),
    svgEl("path", {
      d: "M 130 220 L 145 220 L 145 235",
      fill: "none",
      stroke: "var(--color-danger)",
      "stroke-width": 1.8,
    }),
    line(125.5, 49.5, 345.5, 229.5, warn, 3.2),
    line(134.5, 60.5, 354.5, 240.5, warn, 3.2),
  );

  for (let y = 50; y < 235; y += 22) {
    svg.append(line(60, y, 130, y, "var(--color-border)", 0.9));
  }
  for (let i = 1; i <= 7; i += 1) {
    const t = i / 8;
    const rx = 130 + t * 220;
    const ry = 55 + t * 180;
    svg.append(line(rx - 4.5, ry - 5.5, rx + 4.5, ry + 5.5, warn, 2.2));
  }

  appendDoubleArrow(svg, { x1: 40, y1: 58, x2: 40, y2: 232, color: "var(--color-primary)" });
  appendDoubleArrow(svg, { x1: 134, y1: 270, x2: 346, y2: 270, color: "var(--color-primary)" });

  const tinggiTxt = config.tinggiLabel.includes("=")
    ? config.tinggiLabel
    : `Tinggi = ${config.tinggiLabel}`;
  const pillBase = {
    fill: "var(--color-surface)",
    stroke: "var(--color-primary-border)",
    color: "var(--color-primary-text)",
  };

  appendLabelPill(svg, { ...pillBase, x: 41, y: 144, w: 74, h: 24, label: tinggiTxt, size: 10.5 });
  appendLabelPill(svg, {
    ...pillBase,
    x: 240,
    y: 270,
    w: 88,
    h: 24,
    label: `Jarak = ${config.jarakLabel}`,
    size: 11,
  });
  appendLabelPill(svg, {
    x: 272,
    y: 119,
    w: 108,
    h: 26,
    label: `Tangga = ${config.panjangTangga}`,
    fill: "var(--color-warn-bg)",
    stroke: warn,
    color: "var(--color-warn-fg)",
    size: 12,
  });

  /** @param {number} x @param {number} y @param {string} text @param {string} anchor */
  const lbl = (x, y, text, anchor) =>
    svgEl(
      "text",
      {
        x,
        y,
        "text-anchor": anchor,
        fill: "var(--color-text-muted)",
        "font-size": 10,
        "font-weight": 700,
      },
      text,
    );
  svg.append(lbl(95, 20, "TEMBOK", "middle"), lbl(405, 226, "LANTAI DATAR", "end"));

  figure.append(
    svg,
    el("figcaption", {
      data: { ui: "diagram-caption" },
      text: "Ilustrasi skematis (tidak berskala): segitiga siku-siku antara tinggi tembok, jarak kaki tangga, dan panjang tangga.",
    }),
  );
  return figure;
}

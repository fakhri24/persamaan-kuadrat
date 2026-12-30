import { el, svgEl } from "./dom.js";
import { appendDiagonalHatch, appendDoubleArrow } from "./svg-helpers.js";

/**
 * Skema Contoh 5.5: lapangan persegi panjang dengan jalan 2 m pada tiga sisi luarnya.
 * @returns {HTMLElement}
 */
export function buildContoh55Figure() {
  const figure = el("figure", { data: { ui: "diagram-figure" } });
  const svg = svgEl("svg", {
    viewBox: "0 0 520 310",
    role: "img",
    "aria-label": "Skema lapangan persegi panjang dengan jalan 2 meter di tiga sisi luarnya",
  });
  svg.dataset.ui = "diagram-svg";

  /** @param {number} x @param {number} y @param {string} label @param {number} size */
  const txt = (x, y, label, size, anchor = "middle", fill = "var(--color-primary-text)") =>
    svgEl(
      "text",
      { x, y, "text-anchor": anchor, fill, "font-size": size, "font-weight": 800 },
      label,
    );

  svg.append(
    svgEl("rect", {
      x: 40,
      y: 28,
      width: 440,
      height: 248,
      rx: 8,
      fill: "var(--color-surface)",
      stroke: "var(--color-text)",
      "stroke-width": 2.2,
    }),
    svgEl("rect", {
      x: 110,
      y: 98,
      width: 300,
      height: 178,
      fill: "var(--color-primary-soft-bg)",
      stroke: "var(--color-primary)",
      "stroke-width": 2.2,
    }),
  );

  appendDiagonalHatch(svg, {
    x: 110,
    y: 98,
    w: 300,
    h: 178,
    step: 14,
    stroke: "var(--color-primary-border)",
  });

  svg.append(
    txt(260, 66, "Jalan", 15, "middle", "var(--color-text)"),
    svgEl("rect", {
      x: 196,
      y: 164,
      width: 128,
      height: 38,
      rx: 8,
      fill: "var(--color-surface)",
      stroke: "var(--color-primary-border)",
    }),
    txt(260, 188, "Lapangan", 16, "middle", "var(--color-text)"),
    txt(260, 242, "panjang = 2l", 14),
    txt(174, 68, "2 m", 13, "start"),
    txt(75, 252, "2 m", 13),
    txt(445, 252, "2 m", 13),
  );

  const primary = "var(--color-primary)";
  appendDoubleArrow(svg, { x1: 160, y1: 32, x2: 160, y2: 94, color: primary, head: 8 });
  appendDoubleArrow(svg, { x1: 44, y1: 226, x2: 106, y2: 226, color: primary, head: 8 });
  appendDoubleArrow(svg, { x1: 414, y1: 226, x2: 476, y2: 226, color: primary, head: 8 });

  const caption = el("figcaption", {
    data: { ui: "diagram-caption" },
    text: "Gambar Contoh 5.5: Lapangan persegi panjang dengan jalan selebar 2 meter pada tiga sisi luarnya.",
  });
  figure.append(svg, caption);
  return figure;
}

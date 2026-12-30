import { el, svgEl } from "./dom.js";
import { appendDoubleArrow } from "./svg-helpers.js";

/**
 * Skema kolam renang persegi panjang yang dikelilingi jalan setapak seragam di 4 sisi.
 * @param {{ luasKolamLabel?: string, lebarJalanLabel?: string }} config
 * @returns {HTMLElement}
 */
export function buildKolamJalanFigure(config) {
  const luasLabel = config.luasKolamLabel ?? "140 m²";
  const jalanLabel = config.lebarJalanLabel ?? "2 m";
  const figure = el("figure", { data: { ui: "diagram-figure" } });
  const svg = svgEl("svg", {
    viewBox: "0 0 480 278",
    role: "img",
    "aria-label": `Skema kolam renang luas ${luasLabel} dikelilingi jalan setapak selebar ${jalanLabel}`,
  });
  svg.dataset.ui = "diagram-svg";

  const infoFg = "var(--color-info-fg)";
  const pColor = "var(--color-primary)";
  svg.append(
    svgEl("rect", {
      x: 60,
      y: 22,
      width: 360,
      height: 226,
      rx: 10,
      fill: "var(--color-warn-bg)",
      stroke: "var(--color-text)",
      "stroke-width": 2.2,
    }),
    svgEl("rect", {
      x: 102,
      y: 64,
      width: 276,
      height: 142,
      rx: 6,
      fill: "var(--color-info-bg)",
      stroke: "var(--color-info-border)",
      "stroke-width": 2.2,
    }),
    svgEl("rect", {
      x: 164,
      y: 104,
      width: 152,
      height: 62,
      rx: 10,
      fill: "var(--color-surface)",
      stroke: "var(--color-info-border)",
      "stroke-width": 1.4,
    }),
    svgEl(
      "text",
      {
        x: 240,
        y: 127,
        "text-anchor": "middle",
        fill: infoFg,
        "font-size": 12,
        "font-weight": 800,
        "letter-spacing": 1.4,
      },
      "KOLAM RENANG",
    ),
    svgEl(
      "text",
      {
        x: 240,
        y: 151,
        "text-anchor": "middle",
        fill: "var(--color-text)",
        "font-size": 16,
        "font-weight": 800,
      },
      `Luas = ${luasLabel}`,
    ),
    svgEl(
      "text",
      { x: 240, y: 84, "text-anchor": "middle", fill: infoFg, "font-size": 12, "font-weight": 700 },
      "panjang",
    ),
    svgEl(
      "text",
      {
        x: 118,
        y: 135,
        "text-anchor": "middle",
        fill: infoFg,
        "font-size": 12,
        "font-weight": 700,
        transform: "rotate(-90 118 135)",
      },
      "lebar",
    ),
    svgEl("rect", {
      x: 184,
      y: 32,
      width: 112,
      height: 22,
      rx: 5,
      fill: "var(--color-surface)",
      stroke: "var(--color-warn-border)",
    }),
    svgEl(
      "text",
      {
        x: 240,
        y: 47,
        "text-anchor": "middle",
        fill: "var(--color-warn-fg)",
        "font-size": 10.5,
        "font-weight": 800,
      },
      "JALAN SETAPAK",
    ),
  );

  appendDoubleArrow(svg, { x1: 332, y1: 24, x2: 332, y2: 62, color: pColor });
  appendDoubleArrow(svg, { x1: 240, y1: 208, x2: 240, y2: 246, color: pColor });
  appendDoubleArrow(svg, { x1: 62, y1: 135, x2: 100, y2: 135, color: pColor });
  appendDoubleArrow(svg, { x1: 380, y1: 135, x2: 418, y2: 135, color: pColor });

  for (const pos of [
    { x: 356, y: 47 },
    { x: 266, y: 230 },
    { x: 81, y: 120 },
    { x: 399, y: 120 },
  ]) {
    svg.append(
      svgEl("rect", {
        x: pos.x - 18,
        y: pos.y - 13,
        width: 36,
        height: 19,
        rx: 4,
        fill: "var(--color-surface)",
        stroke: "var(--color-primary-border)",
      }),
      svgEl(
        "text",
        {
          x: pos.x,
          y: pos.y,
          "text-anchor": "middle",
          fill: "var(--color-primary-text)",
          "font-size": 11,
          "font-weight": 800,
        },
        jalanLabel,
      ),
    );
  }

  figure.append(
    svg,
    el("figcaption", {
      data: { ui: "diagram-caption" },
      text: `Ilustrasi skematis (tidak berskala): kolam renang persegi panjang yang dikelilingi jalan setapak selebar ${jalanLabel} di keempat sisinya.`,
    }),
  );
  return figure;
}

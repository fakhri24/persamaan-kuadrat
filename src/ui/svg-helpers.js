import { svgEl } from "./dom.js";

/**
 * Menggambar garis arsiran diagonal vektor murni (bebas <pattern>).
 * @param {SVGElement} svg
 * @param {{ x: number, y: number, w: number, h: number, step: number, stroke: string }} rect
 */
export function appendDiagonalHatch(svg, { x, y, w, h, step, stroke }) {
  for (let offset = -h; offset <= w; offset += step) {
    const x1 = Math.max(x, x + offset);
    const y1 = y + Math.max(0, -offset);
    const x2 = Math.min(x + w, x + offset + h);
    const y2 = y + Math.min(h, w - offset);
    if (x2 <= x1 || y2 <= y1) continue;
    svg.append(
      svgEl("line", { x1, y1, x2, y2, stroke, "stroke-width": 1, "stroke-opacity": 0.45 }),
    );
  }
}

/**
 * Menggambar panah ukur dua arah vektor murni (horizontal atau vertikal).
 * @param {SVGElement} svg
 * @param {{ x1: number, y1: number, x2: number, y2: number, color: string, head?: number }} spec
 */
export function appendDoubleArrow(svg, { x1, y1, x2, y2, color, head = 7 }) {
  const half = head / 2;
  svg.append(svgEl("line", { x1, y1, x2, y2, stroke: color, "stroke-width": 1.6 }));
  if (Math.abs(y2 - y1) < 1) {
    svg.append(
      svgEl("path", {
        d: `M${x1} ${y1} L${x1 + head} ${y1 - half} L${x1 + head} ${y1 + half} Z`,
        fill: color,
      }),
      svgEl("path", {
        d: `M${x2} ${y2} L${x2 - head} ${y2 - half} L${x2 - head} ${y2 + half} Z`,
        fill: color,
      }),
    );
    return;
  }
  svg.append(
    svgEl("path", {
      d: `M${x1} ${y1} L${x1 - half} ${y1 + head} L${x1 + half} ${y1 + head} Z`,
      fill: color,
    }),
    svgEl("path", {
      d: `M${x2} ${y2} L${x2 - half} ${y2 - head} L${x2 + half} ${y2 - head} Z`,
      fill: color,
    }),
  );
}

/**
 * Menggambar kotak badge teks vektor murni pada SVG.
 * @param {SVGElement} svg
 * @param {{ x: number, y: number, w: number, h: number, label: string, fill: string, stroke: string, color: string, size: number }} spec
 */
export function appendLabelPill(svg, spec) {
  svg.append(
    svgEl("rect", {
      x: spec.x - spec.w / 2,
      y: spec.y - spec.h / 2,
      width: spec.w,
      height: spec.h,
      rx: 6,
      fill: spec.fill,
      stroke: spec.stroke,
      "stroke-width": 1.3,
    }),
    svgEl(
      "text",
      {
        x: spec.x,
        y: spec.y + 4,
        "text-anchor": "middle",
        fill: spec.color,
        "font-size": spec.size,
        "font-weight": 800,
      },
      spec.label,
    ),
  );
}

import { buildContoh55Figure } from "./diagram-contoh55.js";
import { el } from "./dom.js";
import { renderRichMath } from "./math-render.js";

/** @param {string} content @returns {HTMLElement} */
function richBox(content) {
  const box = el("div", { data: { ui: "rich-math" } });
  renderRichMath(box, content);
  return box;
}

/** @param {'formula' | 'summary'} variant @param {string} content @returns {HTMLElement} */
function callout(variant, content) {
  const box = el("div", { data: { ui: "callout-box", variant } });
  renderRichMath(box, content);
  return box;
}

/**
 * Membangun judul seksi bernomor (mis. 5.1, 5.2).
 * @param {string} num
 * @param {string} title
 * @returns {HTMLElement}
 */
export function buildSectionHeader(num, title) {
  const h2 = el("h2", { data: { ui: "section-heading" } });
  h2.append(
    el("span", { data: { ui: "section-num-pill" }, text: num }),
    el("span", { text: title }),
  );
  return h2;
}

/**
 * Membangun Sub-bab 5.5 (Contoh 5.5 + SVG + Latihan 5.5) dan Rangkuman 5.
 * @returns {HTMLElement[]}
 */
export function buildSub55AndSummarySections() {
  const sec55 = el("section", { attrs: { id: "sub-5-5" }, data: { ui: "section-block" } });
  const contoh = el("div", { data: { ui: "example-group" } });
  contoh.append(
    el("h3", { text: "Contoh 5.5" }),
    richBox(
      "Sebuah lapangan berbentuk persegi panjang. Diketahui panjangnya dua kali lebarnya. Pada tepi sebelah luar tiga sisi lapangan tersebut dibuat jalan yang lebarnya $2\\text{ m}$ (perhatikan gambar). Jika luas seluruh jalan adalah $128\\text{ m}^2$, maka luas lapangan tersebut adalah...",
    ),
    buildContoh55Figure(),
    callout(
      "formula",
      "**Pembahasan:**\n$$\\begin{aligned}\nL_{ABCD} &= (2l + 4)(l + 2) = 2l^2 + 8l + 8 \\\\\nL_{\\text{lapangan}} &= 2l \\cdot l = 2l^2 \\\\\nL_{\\text{lapangan}} &= L_{ABCD} - L_{\\text{jalan}} \\\\\n2l^2 &= 2l^2 + 8l + 8 - 128 \\\\\n8l &= 120 \\\\\nl &= 15\\text{ m} \\\\\nL_{\\text{lapangan}} &= 2(15)^2 = 450\\text{ m}^2\n\\end{aligned}$$\n**Jadi, luas lapangan tersebut adalah $450\\text{ m}^2$.**",
    ),
  );

  const slot55 = el("div", {
    attrs: { id: "latihan-5-5" },
    data: { ui: "subsection-block", latihanSlot: "latihan55" },
  });
  slot55.append(el("h3", { text: "Latihan 5.5" }));
  sec55.append(
    buildSectionHeader("5.5", "Penyelesaian Masalah Dengan Permasalahan Kuadrat"),
    richBox(
      "Persamaan kuadrat diterapkan untuk memodelkan berbagai masalah nyata, mulai dari ukuran taman/lahan, lintasan parabola, hingga dalil Pythagoras.",
    ),
    contoh,
    slot55,
  );

  const summary = el("section", { attrs: { id: "rangkuman-5" }, data: { ui: "section-block" } });
  const card = el("div", { data: { ui: "surface-card" } });
  card.append(
    el("h2", { text: "Rangkuman 5" }),
    callout(
      "summary",
      "**Bentuk Umum:** $ax^2 + bx + c = 0$ dengan $a \\neq 0$ dan $a, b, c \\in \\mathbb{R}$.\n- **Pemfaktoran:** $\\frac{1}{a}(ax + p)(ax + q) = 0$ ($pq = ac$, $p + q = b$)\n- **Kuadrat Sempurna:** $\\left(x + \\frac{b}{2a}\\right)^2 = -\\frac{c}{a} + \\left(\\frac{b}{2a}\\right)^2$\n- **Rumus ABC:** $x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$\n- **Diskriminan:** $D = b^2 - 4ac$ ($D>0$ berbeda, $D=0$ kembar, $D<0$ tidak riil)\n- **Teorema Vieta:** $x_1 + x_2 = -\\frac{b}{a}$ dan $x_1 \\cdot x_2 = \\frac{c}{a}$\n- **Menyusun PK Baru:** $(x - x_1)(x - x_2) = 0$ atau $x^2 - (x_1 + x_2)x + (x_1 \\cdot x_2) = 0$",
    ),
  );
  summary.append(card);
  return [sec55, summary];
}

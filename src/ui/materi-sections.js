import { cloneTemplate, el, qs, qsTemplate } from "./dom.js";
import { buildSectionHeader } from "./materi-summary.js";
import { createDisplayMathBlock, renderInlineMath, renderRichMath } from "./math-render.js";

/** @typedef {import("../core/validate.js").ExampleItem} ExampleItem */

/** @param {string} content @returns {HTMLElement} */
function richBlock(content) {
  const box = el("div", { data: { ui: "rich-math" } });
  renderRichMath(box, content);
  return box;
}

/** @param {'formula' | 'definition' | 'summary' | 'warn'} variant @param {string} content @returns {HTMLElement} */
function callout(variant, content) {
  const box = el("div", { data: { ui: "callout-box", variant } });
  renderRichMath(box, content);
  return box;
}

/** @param {readonly { label: string, tex: string, note?: string }[]} chips @returns {HTMLElement} */
function formulaChips(chips) {
  const grid = el("div", { data: { ui: "rumus-chip-grid" } });
  for (const item of chips) {
    const card = el("div", { data: { ui: "rumus-chip" } });
    card.append(el("div", { data: { ui: "chip-label" }, text: item.label }));
    card.append(createDisplayMathBlock(item.tex));
    if (item.note) {
      const note = el("div", { data: { ui: "chip-note" } });
      renderInlineMath(note, item.note);
      card.append(note);
    }
    grid.append(card);
  }
  return grid;
}

/**
 * Membuat blok contoh soal beserta pembahasan vertikal.
 * @param {string} heading
 * @param {readonly ExampleItem[]} items
 * @returns {HTMLElement}
 */
export function buildExampleGroup(heading, items) {
  const group = el("div", { data: { ui: "example-group" } });
  group.append(el("h3", { text: heading }));
  const tpl = qsTemplate(document, '[data-ui="example-card-template"]');
  for (const item of items) {
    const card = cloneTemplate(tpl);
    renderInlineMath(qs(card, '[data-ref="example-label"]'), item.label);
    renderRichMath(qs(card, '[data-ref="example-body"]'), item.body);
    group.append(card);
  }
  return group;
}

/**
 * Membangun konten teori Sub-bab 5.1.
 * @param {readonly ExampleItem[]} examples51
 * @returns {HTMLElement}
 */
export function buildSub51Section(examples51) {
  const sec = el("section", { attrs: { id: "sub-5-1" }, data: { ui: "section-block" } });
  sec.append(buildSectionHeader("5.1", "Mencari Akar-akar Persamaan Kuadrat"));

  const sub1 = el("div", { attrs: { id: "sub-5-1-1" }, data: { ui: "subsection-block" } });
  sub1.append(
    el("h3", { text: "5.1.1. Pengertian Persamaan Kuadrat" }),
    richBlock(
      "Persamaan kuadrat adalah persamaan yang memuat variabel dengan pangkat tertinggi (derajat) sama dengan dua. Bentuk umum persamaan kuadrat:",
    ),
    callout(
      "formula",
      "$$ax^2 + bx + c = 0$$\ndengan $a \\neq 0$ dan $a, b, c \\in \\mathbb{R}$.\n- $x$ = variabel persamaan kuadrat\n- $a$ = koefisien $x^2$, $b$ = koefisien $x$, $c$ = konstanta",
    ),
  );

  const sub2 = el("div", { attrs: { id: "sub-5-1-2" }, data: { ui: "subsection-block" } });
  sub2.append(
    el("h3", { text: "5.1.2. Menyelesaikan Persamaan Kuadrat" }),
    richBlock(
      "Nilai variabel $x$ yang memenuhi $ax^2 + bx + c = 0$ disebut **akar-akar persamaan kuadrat** ($x_1$ dan $x_2$). Ada tiga metode utama untuk menentukannya:",
    ),
    formulaChips([
      {
        label: "1. Pemfaktoran",
        tex: "\\frac{1}{a}(ax + p)(ax + q) = 0",
        note: "Syarat: $p \\cdot q = a \\cdot c$ dan $p + q = b$",
      },
      {
        label: "2. Kuadrat Sempurna",
        tex: "\\left(x + \\frac{b}{2a}\\right)^2 = -\\frac{c}{a} + \\left(\\frac{b}{2a}\\right)^2",
        note: "Ubah ke bentuk $(x + p)^2 = q$",
      },
      {
        label: "3. Rumus Alkhawarizmi (ABC)",
        tex: "x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
        note: "Berlaku untuk seluruh persamaan kuadrat",
      },
    ]),
  );

  const a1 = el("div", { attrs: { id: "sub-5-1-pemfaktoran" }, data: { ui: "subsection-block" } });
  a1.append(
    el("h4", { text: "1. Metode Pemfaktoran" }),
    richBlock(
      "Uraikan $ax^2 + bx + c = 0$ menjadi dua faktor linear dengan $p \\cdot q = a \\cdot c$ dan $p + q = b$.",
    ),
  );

  const a2 = el("div", {
    attrs: { id: "sub-5-1-kuadrat-sempurna" },
    data: { ui: "subsection-block" },
  });
  a2.append(
    el("h4", { text: "2. Melengkapkan Kuadrat Sempurna" }),
    richBlock(
      "Contoh $(x - 2)^2 = 9$:\n$$\\begin{aligned}\n(x - 2)^2 &= 9 \\\\\nx - 2 &= \\pm\\sqrt{9} \\\\\nx &= 2 \\pm 3\n\\end{aligned}$$\nDiperoleh $x_1 = 5$ atau $x_2 = -1$.\n- **Langkah 1:** Ubah menjadi $ax^2 + bx = -c$.\n- **Langkah 2:** Jika $a \\neq 1$, bagi kedua ruas dengan $a$.\n- **Langkah 3:** Tambahkan kedua ruas dengan $\\left(\\frac{b}{2a}\\right)^2$ lalu tarik akar kuadratnya.",
    ),
  );

  const a3 = el("div", { attrs: { id: "sub-5-1-rumus-abc" }, data: { ui: "subsection-block" } });
  a3.append(
    el("h4", { text: "3. Rumus Alkhawarizmi (Rumus Kecap / ABC)" }),
    richBlock(
      "Jika sulit difaktorkan dengan bilangan bulat, gunakan $x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.",
    ),
  );

  const lat = el("div", {
    attrs: { id: "latihan-5-1" },
    data: { ui: "subsection-block", latihanSlot: "latihan51" },
  });
  lat.append(el("h3", { text: "Latihan 5.1" }));
  sec.append(sub1, sub2, a1, a2, a3, buildExampleGroup("Contoh 5.1.2", examples51), lat);
  return sec;
}

import { el, qs } from "./dom.js";
import { buildExampleGroup, buildSub51Section } from "./materi-sections.js";
import { buildSectionHeader, buildSub55AndSummarySections } from "./materi-summary.js";
import { createDisplayMathBlock, renderInlineMath, renderRichMath } from "./math-render.js";

/** @typedef {import("../core/validate.js").MateriData} MateriData */
/** @typedef {import("../core/validate.js").PetaBranch} PetaBranch */

/** @param {string} content @returns {HTMLElement} */
function richBox(content) {
  const box = el("div", { data: { ui: "rich-math" } });
  renderRichMath(box, content);
  return box;
}

/** @param {'formula' | 'definition' | 'summary'} variant @param {string} content @returns {HTMLElement} */
function callout(variant, content) {
  const box = el("div", { data: { ui: "callout-box", variant } });
  renderRichMath(box, content);
  return box;
}

/** @param {readonly PetaBranch[]} branches */
function renderPetaKonsep(branches) {
  const grid = qs(document, '[data-ref="peta-konsep-grid"]');
  const nodes = branches.map((branch) => {
    const col = el("div", { data: { ui: "peta-col" } });
    const mainBtn = el("button", {
      attrs: { type: "button" },
      data: { ui: "peta-branch-btn", action: "jump-anchor", target: branch.target },
    });
    mainBtn.append(el("div", { data: { ui: "peta-tag" }, text: branch.tag }));
    const titleEl = el("div", { data: { ui: "peta-title" } });
    renderInlineMath(titleEl, branch.title);
    mainBtn.append(titleEl);
    if (branch.subtitle) {
      const subEl = el("div", { data: { ui: "peta-sub" } });
      renderInlineMath(subEl, branch.subtitle);
      mainBtn.append(subEl);
    }
    col.append(mainBtn);

    if (branch.children.length > 0) {
      const childWrap = el("div", { data: { ui: "peta-child-list" } });
      for (const child of branch.children) {
        const cBtn = el("button", {
          attrs: { type: "button" },
          data: { ui: "peta-child-btn", action: "jump-anchor", target: child.target },
        });
        renderInlineMath(cBtn, child.label);
        childWrap.append(cBtn);
      }
      col.append(childWrap);
    }
    return col;
  });
  grid.replaceChildren(...nodes);
}

/** @param {MateriData} data @returns {HTMLElement} */
function buildSub52Section(data) {
  const sec = el("section", { attrs: { id: "sub-5-2" }, data: { ui: "section-block" } });
  const slot = el("div", {
    attrs: { id: "latihan-5-2" },
    data: { ui: "subsection-block", latihanSlot: "latihan52" },
  });
  slot.append(el("h3", { text: "Latihan 5.2" }));

  sec.append(
    buildSectionHeader("5.2", "Jenis-jenis Akar-akar Persamaan Kuadrat"),
    richBox(
      "Nilai di dalam tanda akar pada rumus Alkhawarizmi $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ disebut **diskriminan ($D$)**.",
    ),
    callout("formula", "$$D = b^2 - 4ac$$"),
    callout(
      "definition",
      "- **$D > 0$** → Kedua akarnya real dan berlainan ($x_1 \\neq x_2$)\n- **$D = 0$** → Kedua akarnya real dan kembar ($x_1 = x_2$)\n- **$D < 0$** → Kedua akarnya tidak real (imajiner)",
    ),
    buildExampleGroup("Contoh 5.2", data.examples52),
    slot,
  );
  return sec;
}

/** @param {MateriData} data @returns {HTMLElement} */
function buildSub53Section(data) {
  const sec = el("section", { attrs: { id: "sub-5-3" }, data: { ui: "section-block" } });
  const slot = el("div", {
    attrs: { id: "latihan-5-3" },
    data: { ui: "subsection-block", latihanSlot: "latihan53" },
  });
  slot.append(el("h3", { text: "Latihan 5.3" }));

  const chipGrid = el("div", { data: { ui: "rumus-chip-grid" } });
  const sumChip = el("div", { data: { ui: "rumus-chip" } });
  sumChip.append(
    el("div", { data: { ui: "chip-label" }, text: "Jumlah Akar" }),
    createDisplayMathBlock("x_1 + x_2 = -\\frac{b}{a}"),
  );
  const prodChip = el("div", { data: { ui: "rumus-chip" } });
  prodChip.append(
    el("div", { data: { ui: "chip-label" }, text: "Hasil Kali Akar" }),
    createDisplayMathBlock("x_1 \\times x_2 = \\frac{c}{a}"),
  );
  chipGrid.append(sumChip, prodChip);

  sec.append(
    buildSectionHeader("5.3", "Jumlah dan Hasil Kali Akar-akar Persamaan Kuadrat"),
    richBox(
      "Misalkan $x_1$ dan $x_2$ adalah akar-akar persamaan kuadrat $ax^2 + bx + c = 0$, maka berlaku Teorema Vieta:",
    ),
    chipGrid,
    buildExampleGroup("Contoh 5.3", data.examples53),
    slot,
  );
  return sec;
}

/** @param {MateriData} data @returns {HTMLElement} */
function buildSub54Section(data) {
  const sec = el("section", { attrs: { id: "sub-5-4" }, data: { ui: "section-block" } });
  const slot = el("div", {
    attrs: { id: "latihan-5-4" },
    data: { ui: "subsection-block", latihanSlot: "latihan54" },
  });
  slot.append(el("h3", { text: "Latihan 5.4" }));

  sec.append(
    buildSectionHeader("5.4", "Menyusun Persamaan Kuadrat Baru"),
    richBox("Terdapat dua metode untuk menyusun persamaan kuadrat baru:"),
    callout(
      "formula",
      "**1. Jika diketahui akar-akar $x_1$ dan $x_2$:**\n$$(x - x_1)(x - x_2) = 0$$\n**2. Jika diketahui jumlah dan hasil kali akar:**\n$$x^2 - (x_1 + x_2)x + (x_1 \\cdot x_2) = 0$$",
    ),
    buildExampleGroup("Contoh 5.4", data.examples54),
    slot,
  );
  return sec;
}

/**
 * Merender seluruh konten Tab 1 (Peta Konsep + Sub-bab 5.1 s.d. 5.5 + Rangkuman 5).
 * @param {MateriData} data
 */
export function mountMateriView(data) {
  renderPetaKonsep(data.petaKonsep);
  const root = qs(document, '[data-ref="materi-sections-root"]');
  root.replaceChildren(
    buildSub51Section(data.examples51),
    buildSub52Section(data),
    buildSub53Section(data),
    buildSub54Section(data),
    ...buildSub55AndSummarySections(),
  );
}

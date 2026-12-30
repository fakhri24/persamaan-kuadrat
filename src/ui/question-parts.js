import { buildKolamJalanFigure } from "./diagram-kolam.js";
import { buildTamanBacaFigure } from "./diagram-taman.js";
import { buildTanggaFigure } from "./diagram-tangga.js";
import { cloneTemplate, el, qs, qsTemplate, renderKatexNode } from "./dom.js";
import { renderInlineMath, renderRichMath } from "./math-render.js";

/** @typedef {import("../core/validate.js").UhQuestion} UhQuestion */
/** @typedef {import("../core/store.js").QuestionEntryState} QuestionEntryState */

/** @param {UhQuestion} q @returns {HTMLElement | null} */
export function buildQuestionDiagram(q) {
  if (q.diagramType === "tangga" && q.diagramConfig) {
    return buildTanggaFigure(q.diagramConfig);
  }
  if (q.diagramType === "persegi-panjang" && q.persegiPanjangConfig) {
    return buildTamanBacaFigure(q.persegiPanjangConfig);
  }
  if (q.diagramType === "kolam-jalan" && q.kolamJalanConfig) {
    return buildKolamJalanFigure(q.kolamJalanConfig);
  }
  return null;
}

/** @param {UhQuestion} q @param {'guided' | 'independent' | 'uh'} mode @returns {HTMLElement} */
export function buildQuestionHeader(q, mode) {
  const row = el("div", { data: { ui: "card-header-row" } });
  const left = el("div", { data: { ui: "card-badges" } });
  left.append(
    el("span", {
      data: { ui: "q-number-badge", optional: q.isOptional ? "true" : "false" },
      text: String(q.number),
    }),
  );

  if (mode === "uh") {
    left.append(
      el("span", {
        data: { ui: "pill-badge", tone: q.isOptional ? "optional" : "main" },
        text: q.isOptional ? "Side-Quest Opsional" : "Soal Wajib",
      }),
    );
  } else {
    left.append(
      el("span", { data: { ui: "pill-badge" }, text: q.categoryTag }),
      el("span", { data: { ui: "pill-badge", tone: "TKA" }, text: q.cognitiveLevel }),
    );
  }

  const weight = el("span", {
    data: { ui: "pill-badge", tone: q.isOptional ? "optional" : "main" },
    text: q.isOptional ? `Bonus Maks +${q.points} Poin` : `Bobot: ${q.points} Poin`,
  });
  row.append(left, weight);
  return row;
}

/** @param {UhQuestion} q @returns {HTMLElement | null} */
export function buildQuestionStimulus(q) {
  if (!q.stimulus) return null;
  const stim = el("div", { data: { ui: "stimulus-box" } });
  const stimTop = el("div", { data: { ui: "card-header-row" } });
  stimTop.append(el("span", { data: { ui: "pill-badge" }, text: q.stimulus.tag }));
  if (q.stimulus.source) {
    stimTop.append(el("span", { text: `Sumber: ${q.stimulus.source}` }));
  }
  const stimBody = el("div", { data: { ui: "rich-math" } });
  renderRichMath(stimBody, q.stimulus.text);
  stim.append(
    stimTop,
    el("h3", { data: { ui: "stimulus-title" }, text: q.stimulus.title }),
    stimBody,
  );
  return stim;
}

/** @param {UhQuestion} q @param {import("../core/validate.js").OptionItem} opt @param {QuestionEntryState} st @param {'paket' | 'uh'} scope @param {HTMLTemplateElement} tpl @returns {HTMLElement} */
function buildOptionRow(q, opt, st, scope, tpl) {
  const row = cloneTemplate(tpl);
  const radio = row.querySelector("input");
  if (radio instanceof HTMLInputElement) {
    radio.name = `${scope}-opt-${q.id}`;
    radio.value = opt.key;
    radio.checked = st.option === opt.key;
    radio.dataset.action = "select-q-opt";
    radio.dataset.scope = scope;
    radio.dataset.qid = q.id;
    radio.setAttribute("aria-label", `Pilihan ${opt.key} soal nomor ${q.number}`);
  }
  row.dataset.state = st.option === opt.key ? "selected" : "idle";
  qs(row, '[data-ref="opt-key"]').textContent = `${opt.key}.`;
  const textEl = qs(row, '[data-ref="opt-text"]');
  if (opt.math) renderKatexNode(textEl, opt.math, false);
  else renderInlineMath(textEl, opt.text);
  return row;
}

/** @param {UhQuestion} q @param {QuestionEntryState} st @param {'paket' | 'uh'} scope @returns {HTMLElement} */
export function buildQuestionInput(q, st, scope) {
  if (q.type === "choice" && q.options) {
    const list = el("div", { data: { ui: "options-list" } });
    const tpl = qsTemplate(document, '[data-ui="option-row-template"]');
    for (const opt of q.options) list.append(buildOptionRow(q, opt, st, scope, tpl));
    return list;
  }

  const input = el("input", {
    attrs: {
      type: "text",
      placeholder: "Ketik jawabanmu di sini...",
      "aria-label": `Ketik jawaban akhir untuk soal nomor ${q.number}`,
    },
    data: { ui: "answer-input", action: "input-q-text", scope, qid: q.id },
  });
  input.value = st.input;
  return input;
}

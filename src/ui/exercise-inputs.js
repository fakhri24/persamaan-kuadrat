import { cloneTemplate, el, qs, qsTemplate, renderKatexNode } from "./dom.js";
import { renderInlineMath } from "./math-render.js";

/** @typedef {import("../core/validate.js").ExerciseItemData} ExerciseItemData */
/** @typedef {import("../core/store.js").ExerciseEntryState} ExerciseEntryState */

/** @param {ExerciseItemData} item @param {ExerciseEntryState} st @returns {HTMLElement} */
function buildOptionList(item, st) {
  const list = el("div", { data: { ui: "options-list" } });
  const tpl = qsTemplate(document, '[data-ui="option-row-template"]');
  for (const opt of item.options ?? []) {
    const row = cloneTemplate(tpl);
    const radio = row.querySelector("input");
    if (radio instanceof HTMLInputElement) {
      radio.name = `ex-opt-${item.id}`;
      radio.value = opt.key;
      radio.checked = st.option === opt.key;
      radio.dataset.action = "select-exercise-opt";
      radio.dataset.exerciseId = item.id;
      radio.setAttribute("aria-label", `Pilihan ${opt.key} ${item.id}`);
    }
    row.dataset.state = st.option === opt.key ? "selected" : "idle";
    qs(row, '[data-ref="opt-key"]').textContent = `${opt.key}.`;
    const textEl = qs(row, '[data-ref="opt-text"]');
    if (opt.math) renderKatexNode(textEl, opt.math, false);
    else renderInlineMath(textEl, opt.text);
    list.append(row);
  }
  return list;
}

/** @param {ExerciseItemData} item @param {ExerciseEntryState} st @returns {HTMLElement} */
function buildCheckboxList(item, st) {
  const list = el("div", { data: { ui: "options-list" } });
  const tpl = qsTemplate(document, '[data-ui="checkbox-row-template"]');
  for (const cb of item.checkboxItems ?? []) {
    const row = cloneTemplate(tpl);
    const input = row.querySelector("input");
    const checked = Boolean(st.checkedBoxes[cb.id]);
    if (input instanceof HTMLInputElement) {
      input.checked = checked;
      input.dataset.action = "toggle-exercise-cb";
      input.dataset.exerciseId = item.id;
      input.dataset.cbId = cb.id;
      input.setAttribute("aria-label", `Pernyataan ${cb.id} ${item.id}`);
    }
    row.dataset.state = checked ? "selected" : "idle";
    renderInlineMath(qs(row, '[data-ref="cb-text"]'), cb.text);
    list.append(row);
  }
  return list;
}

/**
 * Membangun area input soal latihan (teks, pilihan ganda, atau kotak centang).
 * @param {ExerciseItemData} item
 * @param {ExerciseEntryState} st
 * @returns {HTMLElement}
 */
export function buildExerciseInputArea(item, st) {
  if (item.type === "options") return buildOptionList(item, st);
  if (item.type === "checkboxes") return buildCheckboxList(item, st);

  const wrap = el("div", { data: { ui: "input-wrap" } });
  const input = el("input", {
    attrs: {
      type: "text",
      placeholder: "Ketik jawaban kamu di sini...",
      "aria-label": `Jawaban ${item.id} nomor ${item.numberLabel}`,
    },
    data: { ui: "answer-input", action: "input-exercise", exerciseId: item.id },
  });
  input.value = st.input;
  wrap.append(input);
  return wrap;
}

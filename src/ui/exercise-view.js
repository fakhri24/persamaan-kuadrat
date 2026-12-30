import { createEmptyExerciseState } from "../core/store.js";
import { el, qs, renderKatexNode } from "./dom.js";
import { buildExerciseInputArea } from "./exercise-inputs.js";
import { renderInlineMath, renderRichMath } from "./math-render.js";

/** @typedef {import("../core/validate.js").ExerciseItemData} ExerciseItemData */
/** @typedef {import("../core/validate.js").ExercisesDataset} ExercisesDataset */
/** @typedef {import("../core/store.js").ExerciseEntryState} ExerciseEntryState */

/** @param {ExerciseItemData} item @param {ExerciseEntryState} st @returns {HTMLElement} */
function buildExerciseActions(item, st) {
  const actions = el("div", { data: { ui: "action-row" } });
  actions.append(
    el("button", {
      attrs: { type: "button", "aria-label": `Periksa Jawaban ${item.id}` },
      data: { ui: "btn", variant: "primary", action: "check-exercise", exerciseId: item.id },
      text: "Periksa Jawaban",
    }),
  );
  if (st.answered) {
    actions.append(
      el("button", {
        attrs: { type: "button", "aria-label": `Coba Lagi ${item.id}` },
        data: { ui: "btn", action: "reset-exercise", exerciseId: item.id },
        text: "Coba Lagi",
      }),
    );
  }
  const expText = st.showExplanation ? "Tutup Pembahasan" : "Lihat Pembahasan";
  actions.append(
    el("button", {
      attrs: {
        type: "button",
        "aria-expanded": String(st.showExplanation),
        "aria-label": `${expText} ${item.id}`,
      },
      data: { ui: "btn", spacer: "push", action: "toggle-exercise-exp", exerciseId: item.id },
      text: expText,
    }),
  );
  return actions;
}

/** @param {ExerciseItemData} item @param {ExerciseEntryState} st @returns {HTMLElement[]} */
function buildExerciseFeedback(item, st) {
  /** @type {HTMLElement[]} */
  const out = [];
  if (st.answered) {
    const msg = st.correct
      ? "Hebat! Jawabanmu tepat sekali."
      : "Jawabanmu belum tepat. Periksa kembali atau buka pembahasan di samping.";
    out.push(
      el("div", {
        attrs: { role: "status", "aria-live": "polite" },
        data: { ui: "feedback-box", tone: st.correct ? "correct" : "warn" },
        text: msg,
      }),
    );
  }
  if (st.showExplanation) {
    const exp = el("div", { data: { ui: "explanation-box" } });
    exp.append(
      el("div", { data: { ui: "explanation-title" }, text: "Pembahasan Langkah Demi Langkah" }),
    );
    const body = el("div", { data: { ui: "rich-math" } });
    renderRichMath(body, item.explanation);
    exp.append(body);
    out.push(exp);
  }
  return out;
}

/** @param {ExerciseItemData} item @param {ExerciseEntryState} st @returns {HTMLElement} */
function buildExerciseCard(item, st) {
  const card = el("article", { data: { ui: "question-card", exerciseCard: item.id } });
  if (st.answered) card.dataset.grade = st.correct ? "correct" : "wrong";

  const head = el("div", { data: { ui: "card-header-row" } });
  const badges = el("div", { data: { ui: "card-badges" } });
  badges.append(el("span", { data: { ui: "q-number-badge" }, text: item.numberLabel }));
  if (item.questType) {
    const label = item.questType === "main" ? "Main Quest" : "Side Quest";
    badges.append(el("span", { data: { ui: "pill-badge", tone: item.questType }, text: label }));
  }
  head.append(badges);

  const prompt = el("div", { data: { ui: "rich-math" } });
  renderInlineMath(prompt, item.question);
  if (item.mathQuestion) {
    const mathSpan = el("span", { data: { ui: "math-inline" } });
    renderKatexNode(mathSpan, item.mathQuestion, false);
    prompt.append(document.createTextNode(" "), mathSpan);
  }

  card.append(
    head,
    prompt,
    buildExerciseInputArea(item, st),
    buildExerciseActions(item, st),
    ...buildExerciseFeedback(item, st),
  );
  return card;
}

/**
 * Merender seluruh 5 kelompok Latihan (5.1 - 5.5) pada Tab Materi.
 * @param {ExercisesDataset} dataset
 * @param {Record<string, ExerciseEntryState>} states
 */
export function renderAllExercises(dataset, states) {
  /** @type {Array<[keyof ExercisesDataset, string]>} */
  const groups = [
    ["latihan51", "Latihan 5.1"],
    ["latihan52", "Latihan 5.2"],
    ["latihan53", "Latihan 5.3"],
    ["latihan54", "Latihan 5.4"],
    ["latihan55", "Latihan 5.5"],
  ];

  for (const [key, title] of groups) {
    const slot = qs(document, `[data-latihan-slot="${key}"]`);
    const heading = el("h3", { text: title });
    const cards = dataset[key].map((item) =>
      buildExerciseCard(item, states[item.id] ?? createEmptyExerciseState()),
    );
    slot.replaceChildren(heading, ...cards);
  }
}

/**
 * Memperbarui satu kartu latihan agar fokus input teks tidak terganggu.
 * @param {ExerciseItemData} item
 * @param {ExerciseEntryState} st
 */
export function patchExerciseCard(item, st) {
  const existing = document.querySelector(`[data-exercise-card="${item.id}"]`);
  if (!(existing instanceof HTMLElement)) return;
  existing.replaceWith(buildExerciseCard(item, st));
}

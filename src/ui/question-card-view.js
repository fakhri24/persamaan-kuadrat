import { createEmptyQuestionState } from "../core/store.js";
import { el } from "./dom.js";
import { createDisplayMathBlock, renderRichMath } from "./math-render.js";
import {
  buildQuestionDiagram,
  buildQuestionHeader,
  buildQuestionInput,
  buildQuestionStimulus,
} from "./question-parts.js";

/** @typedef {import("../core/validate.js").UhQuestion} UhQuestion */
/** @typedef {import("../core/store.js").QuestionEntryState} QuestionEntryState */

/** @param {UhQuestion} q @param {QuestionEntryState} st @param {'guided' | 'independent' | 'uh'} mode @param {'paket' | 'uh'} scope @returns {HTMLElement} */
function buildActions(q, st, mode, scope) {
  const actions = el("div", { data: { ui: "action-row" } });
  actions.append(
    el("button", {
      attrs: { type: "button", "aria-label": `Periksa Jawaban soal nomor ${q.number}` },
      data: {
        ui: "btn",
        variant: q.isOptional ? "warn" : "primary",
        action: "check-q",
        scope,
        qid: q.id,
      },
      text: "Periksa Jawaban",
    }),
  );

  if (mode === "guided" && q.hint) {
    actions.append(
      el("button", {
        attrs: { type: "button", "aria-expanded": String(st.showHint) },
        data: { ui: "btn", variant: "warn", action: "toggle-q-hint", scope, qid: q.id },
        text: st.showHint ? "Tutup Petunjuk" : "Buka Petunjuk (Hint)",
      }),
    );
  }

  const expLabel = st.showExplanation ? "Tutup Pembahasan" : "Buka Pembahasan";
  actions.append(
    el("button", {
      attrs: {
        type: "button",
        "aria-expanded": String(st.showExplanation),
        "aria-label": `${expLabel} soal nomor ${q.number}`,
      },
      data: { ui: "btn", spacer: "push", action: "toggle-q-exp", scope, qid: q.id },
      text: expLabel,
    }),
  );

  if (st.answered) {
    actions.append(
      el("button", {
        attrs: { type: "button", "aria-label": `Ulangi soal nomor ${q.number}` },
        data: { ui: "btn", action: "reset-q", scope, qid: q.id },
        text: "Ulangi",
      }),
    );
  }
  return actions;
}

/** @param {UhQuestion} q @param {QuestionEntryState} st @returns {HTMLElement} */
function buildAnswerStatusBox(q, st) {
  const okMsg = q.isOptional
    ? `Jawaban Tepat! Bonus +${q.points} poin diraih.`
    : `Benar Sekali! Jawabanmu tepat (+${q.points} poin).`;
  const errMsg = `Belum Tepat. Kunci yang diharapkan: ${q.correctAnswer}. Periksa langkahmu pada pembahasan.`;
  return el("div", {
    attrs: { role: "status", "aria-live": "polite" },
    data: { ui: "feedback-box", tone: st.correct ? "correct" : "wrong" },
    text: st.correct ? okMsg : errMsg,
  });
}

/** @param {UhQuestion} q @param {QuestionEntryState} st @param {'guided' | 'independent' | 'uh'} mode @returns {HTMLElement[]} */
function buildFeedbackNodes(q, st, mode) {
  /** @type {HTMLElement[]} */
  const nodes = [];

  if (st.emptyWarning) {
    const msg =
      q.type === "choice"
        ? "Pilih salah satu opsi terlebih dahulu sebelum memeriksa jawaban."
        : "Isi jawabanmu terlebih dahulu sebelum memeriksa.";
    nodes.push(
      el("p", { attrs: { role: "alert" }, data: { ui: "feedback-box", tone: "warn" }, text: msg }),
    );
  }

  if (st.answered) nodes.push(buildAnswerStatusBox(q, st));

  if (st.showHint && q.hint && mode === "guided") {
    const hintBox = el("div", { data: { ui: "callout-box", variant: "warn" } });
    hintBox.append(el("div", { data: { ui: "explanation-title" }, text: "Petunjuk Awal (Hint)" }));
    const hBody = el("div", { data: { ui: "rich-math" } });
    renderRichMath(hBody, q.hint);
    hintBox.append(hBody);
    nodes.push(hintBox);
  }

  if (st.showExplanation) {
    const exp = el("div", { data: { ui: "explanation-box" } });
    exp.append(
      el("div", { data: { ui: "explanation-title" }, text: "Langkah Pembahasan & Kunci Jawaban" }),
    );
    const eBody = el("div", { data: { ui: "rich-math" } });
    renderRichMath(eBody, q.explanation);
    exp.append(eBody);
    nodes.push(exp);
  }
  return nodes;
}

/**
 * Membangun satu kartu soal interaktif untuk Paket A/B maupun Ulangan Harian.
 * @param {UhQuestion} q
 * @param {'guided' | 'independent' | 'uh'} mode
 * @param {QuestionEntryState | undefined} rawState
 * @returns {HTMLElement}
 */
export function buildQuestionCard(q, mode, rawState) {
  const st = rawState ?? createEmptyQuestionState();
  const scope = mode === "uh" ? "uh" : "paket";
  const card = el("article", {
    data: {
      ui: "question-card",
      qCard: `${scope}:${q.id}`,
      optional: q.isOptional ? "true" : "false",
    },
  });
  if (st.answered) card.dataset.grade = st.correct ? "correct" : "wrong";

  card.append(buildQuestionHeader(q, mode));

  const stim = buildQuestionStimulus(q);
  if (stim) card.append(stim);

  const diagram = buildQuestionDiagram(q);
  if (diagram) card.append(diagram);

  const prompt = el("div", { data: { ui: "rich-math" } });
  renderRichMath(prompt, q.question);
  card.append(prompt);

  if (q.mathPrompt) {
    const box = el("div", { data: { ui: "math-prompt-box" } });
    box.append(createDisplayMathBlock(q.mathPrompt));
    card.append(box);
  }

  card.append(
    buildQuestionInput(q, st, scope),
    buildActions(q, st, mode, scope),
    ...buildFeedbackNodes(q, st, mode),
  );
  return card;
}

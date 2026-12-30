import { isAnswerCorrect, isChoiceCorrect } from "../core/answer-check.js";
import { computeEvaluationSummary } from "../core/scoring.js";
import { cloneTemplate, el, qs, qsTemplate } from "./dom.js";
import { createDisplayMathBlock, renderInlineMath, renderRichMath } from "./math-render.js";

/** @typedef {import("../core/validate.js").EvaluationQuestion} EvaluationQuestion */
/** @typedef {import("../core/store.js").AppState} AppState */

/** @param {EvaluationQuestion} q @param {string} userAns @returns {HTMLElement} */
function buildEvalInput(q, userAns) {
  if (q.type !== "options" || !q.options) {
    const input = el("input", {
      attrs: {
        type: "text",
        placeholder: "Ketik jawabanmu di sini...",
        "aria-label": `Jawaban evaluasi nomor ${q.id}`,
      },
      data: { ui: "answer-input", action: "input-evaluasi", evalId: String(q.id) },
    });
    input.value = userAns;
    return input;
  }

  const list = el("div", { data: { ui: "options-list" } });
  const tpl = qsTemplate(document, '[data-ui="option-row-template"]');
  for (const opt of q.options) {
    const row = cloneTemplate(tpl);
    const radio = row.querySelector("input");
    if (radio instanceof HTMLInputElement) {
      radio.name = `evaluasi-opt-${q.id}`;
      radio.value = opt.key;
      radio.checked = userAns === opt.key;
      radio.dataset.action = "select-evaluasi-opt";
      radio.dataset.evalId = String(q.id);
      radio.setAttribute("aria-label", `Pilihan ${opt.key} untuk evaluasi nomor ${q.id}`);
    }
    row.dataset.state = userAns === opt.key ? "selected" : "idle";
    qs(row, '[data-ref="opt-key"]').textContent = `(${opt.key})`;
    renderInlineMath(qs(row, '[data-ref="opt-text"]'), opt.text);
    list.append(row);
  }
  return list;
}

/** @param {EvaluationQuestion} q @param {boolean} submitted @param {boolean} ok @param {boolean} isOpen @returns {HTMLElement} */
function buildEvalActions(q, submitted, ok, isOpen) {
  const actions = el("div", { data: { ui: "action-row" } });
  if (submitted) {
    const statusText = ok ? "Jawaban Benar" : `Belum tepat (Kunci: ${q.correctAnswer})`;
    actions.append(
      el("span", { data: { ui: "pill-badge", tone: ok ? "main" : "side" }, text: statusText }),
    );
  }
  const btnText = isOpen ? "Tutup Pembahasan" : "Lihat Pembahasan";
  actions.append(
    el("button", {
      attrs: {
        type: "button",
        "aria-expanded": String(isOpen),
        "aria-label": `${btnText} Evaluasi nomor ${q.id}`,
      },
      data: { ui: "btn", spacer: "push", action: "toggle-evaluasi-exp", evalId: String(q.id) },
      text: btnText,
    }),
  );
  return actions;
}

/**
 * Membangun satu kartu soal Evaluasi 5.
 * @param {EvaluationQuestion} q
 * @param {AppState} state
 * @returns {HTMLElement}
 */
function buildEvalCard(q, state) {
  const userAns = state.evalAnswers[String(q.id)] ?? "";
  const ok =
    q.type === "options"
      ? isChoiceCorrect(userAns, q.correctAnswer)
      : isAnswerCorrect(userAns, q.correctAnswer, q.acceptedAnswers);
  const isOpen = state.evalShowAllExp || Boolean(state.evalOpenItems[String(q.id)]);

  const card = el("article", { data: { ui: "question-card", evalCard: String(q.id) } });
  if (state.evalSubmitted) card.dataset.grade = ok ? "correct" : "wrong";

  const prompt = el("div", { data: { ui: "rich-math" } });
  renderRichMath(prompt, q.question);
  card.append(prompt);

  if (q.mathFormula) {
    const mBox = el("div", { data: { ui: "math-prompt-box" } });
    mBox.append(createDisplayMathBlock(q.mathFormula));
    card.append(mBox);
  }

  card.append(buildEvalInput(q, userAns), buildEvalActions(q, state.evalSubmitted, ok, isOpen));

  if (isOpen) {
    const exp = el("div", { data: { ui: "explanation-box" } });
    exp.append(el("div", { data: { ui: "explanation-title" }, text: "Pembahasan Lengkap" }));
    const body = el("div", { data: { ui: "rich-math" } });
    renderRichMath(body, q.explanation);
    exp.append(body);
    card.append(exp);
  }

  return card;
}

/**
 * Merender seksi Evaluasi 5 (17 soal interaktif + kartu skor).
 * @param {readonly EvaluationQuestion[]} questions
 * @param {AppState} state
 */
export function renderEvaluationSection(questions, state) {
  const root = qs(document, '[data-ref="evaluation-root"]');
  const wrapper = el("div", { data: { ui: "surface-card" } });

  const topBar = el("div", { data: { ui: "mode-bar" } });
  const intro = el("div");
  intro.append(
    el("span", { data: { ui: "pill-badge" }, text: "Uji Pemahaman Komprehensif" }),
    el("h2", { text: "Evaluasi 5" }),
    el("p", {
      text: "Uji pemahamanmu secara menyeluruh dengan menyelesaikan 17 soal evaluasi Bab 5 berikut.",
    }),
  );

  const btnGroup = el("div", { data: { ui: "card-badges" } });
  btnGroup.append(
    el("button", {
      attrs: { type: "button" },
      data: { ui: "btn", variant: "primary", action: "submit-evaluation" },
      text: "Periksa Jawaban Evaluasi",
    }),
  );
  if (state.evalSubmitted) {
    btnGroup.append(
      el("button", {
        attrs: { type: "button" },
        data: { ui: "btn", action: "reset-evaluation" },
        text: "Reset Evaluasi",
      }),
    );
  }
  topBar.append(intro, btnGroup);
  wrapper.append(topBar);

  if (state.evalSubmitted) {
    const summary = computeEvaluationSummary(questions, state.evalAnswers);
    const scoreBox = el("div", {
      attrs: { role: "status", "aria-live": "polite" },
      data: { ui: "callout-box", variant: summary.score >= 70 ? "summary" : "warn" },
    });
    const row = el("div", { data: { ui: "mode-bar" } });
    const left = el("div");
    left.append(
      el("h3", { text: `Skor Evaluasi: ${summary.score} / 100 — ${summary.headline}` }),
      el("p", {
        text: `Kamu menjawab benar ${summary.correctCount} dari ${summary.total} butir soal.`,
      }),
    );
    const toggleAllBtn = el("button", {
      attrs: { type: "button" },
      data: { ui: "btn", action: "toggle-all-evaluasi-exp" },
      text: state.evalShowAllExp ? "Sembunyikan Semua Pembahasan" : "Buka Semua Pembahasan",
    });
    row.append(left, toggleAllBtn);
    scoreBox.append(row);
    wrapper.append(scoreBox);
  }

  for (const q of questions) {
    wrapper.append(buildEvalCard(q, state));
  }

  root.replaceChildren(wrapper);
}

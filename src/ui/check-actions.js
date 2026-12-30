import { isAnswerCorrect, isCheckboxSetCorrect, isChoiceCorrect } from "../core/answer-check.js";
import {
  createEmptyExerciseState,
  createEmptyQuestionState,
  omitStateKeys,
} from "../core/store.js";
import { launchConfetti } from "./confetti.js";
import { qs, qsDialog } from "./dom.js";

/** @typedef {import("../core/validate.js").ExerciseItemData} ExerciseItemData */
/** @typedef {import("../core/validate.js").EvaluationQuestion} EvaluationQuestion */
/** @typedef {import("../core/validate.js").UhDataset} UhDataset */
/** @typedef {import("../core/validate.js").UhQuestion} UhQuestion */
/** @typedef {import("../core/store.js").AppState} AppState */
/** @typedef {{ getState: () => AppState, setState: (fn: (prev: AppState) => AppState) => void }} AppStore */
/**
 * @typedef {{
 *   exerciseMap: Map<string, ExerciseItemData>,
 *   evaluation: readonly EvaluationQuestion[],
 *   uhData: UhDataset,
 *   uhMap: Map<string, UhQuestion>,
 *   onExercisePatched: (id: string) => void
 * }} EventContext
 */

/** @param {AppStore} store @param {EventContext} ctx @param {string} id */
export function handleCheckExercise(store, ctx, id) {
  const item = ctx.exerciseMap.get(id);
  if (!item) return;

  store.setState((prev) => {
    const cur = prev.exercises[id] ?? createEmptyExerciseState();
    let ok = false;
    if (item.type === "options") {
      ok = isChoiceCorrect(cur.option, item.correctAnswer ?? "");
    } else if (item.type === "checkboxes") {
      ok = isCheckboxSetCorrect(cur.checkedBoxes, item.checkboxItems ?? []);
    } else {
      ok = isAnswerCorrect(cur.input, item.correctAnswer ?? "", item.acceptedAnswers ?? []);
    }
    return {
      ...prev,
      exercises: { ...prev.exercises, [id]: { ...cur, answered: true, correct: ok } },
    };
  });
  ctx.onExercisePatched(id);
}

/** @param {AppStore} store @param {EventContext} ctx @param {'paket' | 'uh'} scope @param {string} qid */
export function handleCheckQuestion(store, ctx, scope, qid) {
  const q = ctx.uhMap.get(qid);
  if (!q) return;

  const stateKey = scope === "uh" ? "uhStates" : "paketStates";
  let celebrateBonus = false;

  store.setState((prev) => {
    const cur = prev[stateKey][qid] ?? createEmptyQuestionState();
    const hasVal = q.type === "choice" ? Boolean(cur.option) : cur.input.trim().length > 0;
    if (!hasVal) {
      return { ...prev, [stateKey]: { ...prev[stateKey], [qid]: { ...cur, emptyWarning: true } } };
    }
    const ok =
      q.type === "choice"
        ? isChoiceCorrect(cur.option, q.correctAnswer)
        : isAnswerCorrect(cur.input, q.correctAnswer, q.acceptedAnswers);
    if (scope === "uh" && ok && q.isOptional) celebrateBonus = true;
    return {
      ...prev,
      [stateKey]: {
        ...prev[stateKey],
        [qid]: { ...cur, answered: true, correct: ok, emptyWarning: false },
      },
    };
  });

  if (celebrateBonus) launchConfetti(32);
}

/** @param {AppStore} store @param {'paket' | 'uh'} kind */
export function openResetDialog(store, kind) {
  const st = store.getState();
  let label = `Paket ${st.activePaket}`;
  if (kind === "uh") {
    label = st.activeUhPkg === "paket1" ? "Paket 1 (UH Utama)" : "Paket 2 (UH Susulan)";
  }
  store.setState((prev) => ({ ...prev, pendingReset: kind }));
  qs(document, '[data-ref="reset-dialog-message"]').textContent =
    `Apakah kamu ingin mengosongkan semua jawaban dan mereset skor pada ${label}?`;
  qsDialog(document, '[data-ui="reset-dialog"]').showModal();
}

/** @param {AppStore} store @param {EventContext} ctx */
export function confirmReset(store, ctx) {
  const st = store.getState();
  if (st.pendingReset === "paket") {
    const list = st.activePaket === "A" ? ctx.uhData.paketA : ctx.uhData.paketB;
    store.setState((prev) => ({
      ...prev,
      paketStates: omitStateKeys(
        prev.paketStates,
        list.map((q) => q.id),
      ),
      pendingReset: null,
    }));
  } else if (st.pendingReset === "uh") {
    const list = st.activeUhPkg === "paket1" ? ctx.uhData.uhPaket1 : ctx.uhData.uhPaket2;
    store.setState((prev) => ({
      ...prev,
      uhStates: omitStateKeys(
        prev.uhStates,
        list.map((q) => q.id),
      ),
      pendingReset: null,
    }));
  }
  qsDialog(document, '[data-ui="reset-dialog"]').close();
}

/** @param {AppStore} store @param {HTMLElement} target @param {'toggle-q-hint' | 'toggle-q-exp' | 'reset-q'} action */
export function mutateQuestionToggle(store, target, action) {
  const key = target.dataset.scope === "uh" ? "uhStates" : "paketStates";
  const qid = target.dataset.qid ?? "";
  store.setState((prev) => {
    const cur = prev[key][qid] ?? createEmptyQuestionState();
    if (action === "reset-q") return { ...prev, [key]: omitStateKeys(prev[key], [qid]) };
    const patch =
      action === "toggle-q-hint"
        ? { showHint: !cur.showHint }
        : { showExplanation: !cur.showExplanation };
    return { ...prev, [key]: { ...prev[key], [qid]: { ...cur, ...patch } } };
  });
}

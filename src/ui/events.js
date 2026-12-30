import { getNextTabId } from "../core/scoring.js";
import { createEmptyExerciseState, createEmptyQuestionState } from "../core/store.js";
import { buildClickHandlers, handleCheckExercise, handleCheckQuestion } from "./actions.js";

/** @typedef {import("./actions.js").AppStore} AppStore */
/** @typedef {import("./actions.js").EventContext} EventContext */

/** @param {AppStore} store @param {HTMLInputElement} target */
function handleTextInput(store, target) {
  const action = target.dataset.action ?? "";
  if (action === "input-exercise") {
    const id = target.dataset.exerciseId ?? "";
    store.setState((prev) => ({
      ...prev,
      exercises: {
        ...prev.exercises,
        [id]: { ...(prev.exercises[id] ?? createEmptyExerciseState()), input: target.value },
      },
    }));
    return;
  }
  if (action === "input-evaluasi") {
    const id = target.dataset.evalId ?? "";
    store.setState((prev) => ({
      ...prev,
      evalAnswers: { ...prev.evalAnswers, [id]: target.value },
    }));
    return;
  }
  if (action === "input-q-text") {
    const key = target.dataset.scope === "uh" ? "uhStates" : "paketStates";
    const qid = target.dataset.qid ?? "";
    store.setState((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [qid]: {
          ...(prev[key][qid] ?? createEmptyQuestionState()),
          input: target.value,
          emptyWarning: false,
        },
      },
    }));
  }
}

/** @param {HTMLInputElement} target */
function syncEvalRadioLabels(target) {
  const group = target.closest('[data-ui="options-list"]');
  if (!group) return;
  for (const lbl of group.querySelectorAll("label")) {
    const radio = lbl.querySelector("input");
    lbl.dataset.state = radio instanceof HTMLInputElement && radio.checked ? "selected" : "idle";
  }
}

/** @param {AppStore} store @param {EventContext} ctx @param {HTMLInputElement} target */
function handleExerciseChoice(store, ctx, target) {
  const id = target.dataset.exerciseId ?? "";
  if (target.dataset.action === "select-exercise-opt") {
    store.setState((prev) => ({
      ...prev,
      exercises: {
        ...prev.exercises,
        [id]: { ...(prev.exercises[id] ?? createEmptyExerciseState()), option: target.value },
      },
    }));
  } else {
    const cbId = target.dataset.cbId ?? "";
    store.setState((prev) => {
      const cur = prev.exercises[id] ?? createEmptyExerciseState();
      return {
        ...prev,
        exercises: {
          ...prev.exercises,
          [id]: { ...cur, checkedBoxes: { ...cur.checkedBoxes, [cbId]: target.checked } },
        },
      };
    });
  }
  ctx.onExercisePatched(id);
}

/** @param {AppStore} store @param {EventContext} ctx @param {HTMLInputElement} target */
function handleChoiceChange(store, ctx, target) {
  const action = target.dataset.action ?? "";
  if (action === "select-exercise-opt" || action === "toggle-exercise-cb") {
    handleExerciseChoice(store, ctx, target);
    return;
  }
  if (action === "select-evaluasi-opt") {
    const id = target.dataset.evalId ?? "";
    store.setState((prev) => ({
      ...prev,
      evalAnswers: { ...prev.evalAnswers, [id]: target.value },
    }));
    syncEvalRadioLabels(target);
    return;
  }
  if (action === "select-q-opt") {
    const key = target.dataset.scope === "uh" ? "uhStates" : "paketStates";
    const qid = target.dataset.qid ?? "";
    store.setState((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [qid]: {
          ...(prev[key][qid] ?? createEmptyQuestionState()),
          option: target.value,
          emptyWarning: false,
        },
      },
    }));
  }
}

/** @param {AppStore} store @param {EventContext} ctx @param {KeyboardEvent} event */
function handleKeydown(store, ctx, event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.getAttribute("role") === "tab") {
    const nextTab = getNextTabId(store.getState().activeTab, event.key);
    if (!nextTab) return;
    event.preventDefault();
    store.setState((prev) => ({ ...prev, activeTab: nextTab }));
    document.getElementById(`tab-${nextTab}`)?.focus();
    return;
  }
  if (event.key !== "Enter" || !(target instanceof HTMLInputElement)) return;
  if (target.dataset.action === "input-exercise") {
    handleCheckExercise(store, ctx, target.dataset.exerciseId ?? "");
  } else if (target.dataset.action === "input-q-text") {
    const scope = target.dataset.scope === "uh" ? "uh" : "paket";
    handleCheckQuestion(store, ctx, scope, target.dataset.qid ?? "");
  }
}

/**
 * Memasang seluruh delegated event listener aplikasi dengan AbortSignal.
 * @param {AppStore} store
 * @param {EventContext} ctx
 * @param {AbortSignal} signal
 */
export function bindAppEvents(store, ctx, signal) {
  const clickHandlers = buildClickHandlers(store, ctx);

  document.addEventListener(
    "click",
    (event) => {
      const raw = event.target;
      if (!(raw instanceof Element)) return;
      const target = raw.closest("[data-action]");
      if (!(target instanceof HTMLElement)) return;
      const handler = clickHandlers[target.dataset.action ?? ""];
      if (handler) handler(target);
    },
    { signal },
  );

  document.addEventListener(
    "input",
    (event) => {
      if (event.target instanceof HTMLInputElement) handleTextInput(store, event.target);
    },
    { signal },
  );

  document.addEventListener(
    "change",
    (event) => {
      if (event.target instanceof HTMLInputElement) handleChoiceChange(store, ctx, event.target);
    },
    { signal },
  );

  document.addEventListener("keydown", (event) => handleKeydown(store, ctx, event), { signal });
}

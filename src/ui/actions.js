import { computeEvaluationSummary } from "../core/scoring.js";
import { createEmptyExerciseState } from "../core/store.js";
import {
  confirmReset,
  handleCheckExercise,
  handleCheckQuestion,
  mutateQuestionToggle,
  openResetDialog,
} from "./check-actions.js";
import { launchConfetti } from "./confetti.js";
import { qsDialog } from "./dom.js";

/** @typedef {import("./check-actions.js").AppStore} AppStore */
/** @typedef {import("./check-actions.js").EventContext} EventContext */
/** @typedef {import("../core/scoring.js").TabId} TabId */
/** @typedef {import("../core/scoring.js").RoadmapFilter} RoadmapFilter */

export { handleCheckExercise, handleCheckQuestion };

/**
 * Membangun tabel dispatch aksi klik agar kompleksitas kognitif tetap rendah.
 * @param {AppStore} store
 * @param {EventContext} ctx
 * @returns {Record<string, (target: HTMLElement) => void>}
 */
export function buildClickHandlers(store, ctx) {
  return {
    "switch-tab": (el) => {
      const tab = /** @type {TabId} */ (el.dataset.tab ?? "materi");
      store.setState((prev) => ({ ...prev, activeTab: tab }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    "toggle-theme": () =>
      store.setState((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" })),
    "open-toc-mobile": () => qsDialog(document, '[data-ui="toc-dialog"]').showModal(),
    "jump-anchor": (el) => {
      document
        .getElementById(el.dataset.target ?? "")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      const dlg = qsDialog(document, '[data-ui="toc-dialog"]');
      if (dlg.open) dlg.close();
    },
    "scroll-top": () => window.scrollTo({ top: 0, behavior: "smooth" }),
    "check-exercise": (el) => handleCheckExercise(store, ctx, el.dataset.exerciseId ?? ""),
    "reset-exercise": (el) => {
      const id = el.dataset.exerciseId ?? "";
      store.setState((prev) => ({
        ...prev,
        exercises: { ...prev.exercises, [id]: createEmptyExerciseState() },
      }));
      ctx.onExercisePatched(id);
    },
    "toggle-exercise-exp": (el) => {
      const id = el.dataset.exerciseId ?? "";
      store.setState((prev) => {
        const cur = prev.exercises[id] ?? createEmptyExerciseState();
        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [id]: { ...cur, showExplanation: !cur.showExplanation },
          },
        };
      });
      ctx.onExercisePatched(id);
    },
    "submit-evaluation": () => {
      store.setState((prev) => ({ ...prev, evalSubmitted: true }));
      if (computeEvaluationSummary(ctx.evaluation, store.getState().evalAnswers).score >= 70) {
        launchConfetti(80);
      }
    },
    "reset-evaluation": () =>
      store.setState((prev) => ({
        ...prev,
        evalAnswers: {},
        evalSubmitted: false,
        evalShowAllExp: false,
        evalOpenItems: {},
      })),
    "toggle-all-evaluasi-exp": () =>
      store.setState((prev) => ({ ...prev, evalShowAllExp: !prev.evalShowAllExp })),
    "toggle-evaluasi-exp": (el) => {
      const id = el.dataset.evalId ?? "";
      store.setState((prev) => ({
        ...prev,
        evalOpenItems: { ...prev.evalOpenItems, [id]: !prev.evalOpenItems[id] },
      }));
    },
    "filter-roadmap": (el) =>
      store.setState((prev) => ({
        ...prev,
        roadmapFilter: /** @type {RoadmapFilter} */ (el.dataset.filter ?? "All"),
      })),
    "toggle-meeting": (el) => {
      const num = Number(el.dataset.meeting);
      store.setState((prev) => ({
        ...prev,
        expandedMeeting: prev.expandedMeeting === num ? null : num,
      }));
    },
    "switch-paket": (el) =>
      store.setState((prev) => ({ ...prev, activePaket: el.dataset.paket === "B" ? "B" : "A" })),
    "switch-uh-pkg": (el) =>
      store.setState((prev) => ({
        ...prev,
        activeUhPkg: el.dataset.pkg === "paket2" ? "paket2" : "paket1",
      })),
    "check-q": (el) =>
      handleCheckQuestion(
        store,
        ctx,
        el.dataset.scope === "uh" ? "uh" : "paket",
        el.dataset.qid ?? "",
      ),
    "toggle-q-hint": (el) => mutateQuestionToggle(store, el, "toggle-q-hint"),
    "toggle-q-exp": (el) => mutateQuestionToggle(store, el, "toggle-q-exp"),
    "reset-q": (el) => mutateQuestionToggle(store, el, "reset-q"),
    "request-reset-paket": () => openResetDialog(store, "paket"),
    "request-reset-uh": () => openResetDialog(store, "uh"),
    "confirm-reset": () => confirmReset(store, ctx),
    "celebrate-uh": () => launchConfetti(90),
  };
}

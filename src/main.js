import { createInitialState, createStore } from "./core/store.js";
import {
  parseStoredTheme,
  validateEvaluationData,
  validateExercisesData,
  validateMateriData,
  validateRoadmapData,
  validateUhData,
} from "./core/validate.js";
import { renderEvaluationSection } from "./ui/evaluation-view.js";
import { bindAppEvents } from "./ui/events.js";
import { patchExerciseCard, renderAllExercises } from "./ui/exercise-view.js";
import { mountMateriView } from "./ui/materi-view.js";
import { renderPaketSection } from "./ui/paket-view.js";
import { renderRoadmapSection } from "./ui/roadmap-view.js";
import {
  needsEvalRender,
  needsPaketRender,
  needsRoadmapRender,
  needsUhRender,
  renderShell,
} from "./ui/shell-sync.js";
import { detectActiveTocId, mountTocLists } from "./ui/toc-view.js";
import { renderUhSection } from "./ui/uh-view.js";

/** @typedef {import("./core/store.js").AppState} AppState */
/** @typedef {import("./core/validate.js").ExerciseItemData} ExerciseItemData */
/** @typedef {import("./core/validate.js").UhQuestion} UhQuestion */

/** @param {string} url @returns {Promise<unknown>} */
async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Gagal memuat ${url} (${res.status})`);
  return res.json();
}

/** @returns {'light' | 'dark'} */
function resolveInitialTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch {
    saved = null;
  }
  return parseStoredTheme(saved, window.matchMedia("(prefers-color-scheme: dark)").matches);
}

/** Titik masuk utama aplikasi Bab 5 Persamaan Kuadrat. */
async function bootstrap() {
  const [rawMateri, rawExercises, rawEval, rawRoadmap, rawUh] = await Promise.all([
    fetchJson("./assets/data/materi-content.json"),
    fetchJson("./assets/data/exercises.json"),
    fetchJson("./assets/data/evaluation.json"),
    fetchJson("./assets/data/roadmap.json"),
    fetchJson("./assets/data/uh-exercises.json"),
  ]);

  const materi = validateMateriData(rawMateri);
  const exercises = validateExercisesData(rawExercises);
  const evaluation = validateEvaluationData(rawEval);
  const roadmap = validateRoadmapData(rawRoadmap);
  const uhData = validateUhData(rawUh);

  /** @type {Map<string, ExerciseItemData>} */
  const exerciseMap = new Map();
  for (const list of Object.values(exercises)) {
    for (const item of list) exerciseMap.set(item.id, item);
  }

  /** @type {Map<string, UhQuestion>} */
  const uhMap = new Map();
  for (const list of [uhData.paketA, uhData.paketB, uhData.uhPaket1, uhData.uhPaket2]) {
    for (const item of list) uhMap.set(item.id, item);
  }

  const store = createStore(createInitialState(resolveInitialTheme()));
  mountTocLists(materi.toc);
  mountMateriView(materi);
  renderAllExercises(exercises, store.getState().exercises);

  /** @param {AppState} state @param {AppState | null} prev */
  function renderApp(state, prev) {
    renderShell(state, prev);
    if (needsEvalRender(state, prev)) renderEvaluationSection(evaluation, state);
    if (needsRoadmapRender(state, prev)) renderRoadmapSection(roadmap, state);
    if (needsPaketRender(state, prev)) renderPaketSection(uhData, state);
    if (needsUhRender(state, prev)) renderUhSection(uhData, state);
  }

  let lastState = store.getState();
  renderApp(lastState, null);

  const controller = new AbortController();
  store.subscribe((next) => {
    renderApp(next, lastState);
    lastState = next;
  }, controller.signal);

  bindAppEvents(
    store,
    {
      exerciseMap,
      evaluation,
      uhData,
      uhMap,
      onExercisePatched: (id) => {
        const item = exerciseMap.get(id);
        const st = store.getState().exercises[id];
        if (item && st) patchExerciseCard(item, st);
      },
    },
    controller.signal,
  );

  window.addEventListener(
    "scroll",
    () => {
      const nextTocId = detectActiveTocId(materi.toc);
      const nextScrollTop = window.scrollY > 400;
      const cur = store.getState();
      if (cur.activeTocId !== nextTocId || cur.showScrollTop !== nextScrollTop) {
        store.setState((prev) => ({
          ...prev,
          activeTocId: nextTocId,
          showScrollTop: nextScrollTop,
        }));
      }
    },
    { passive: true, signal: controller.signal },
  );
}

void bootstrap();

/**
 * Store reaktif satu arah berbasis EventTarget + CustomEvent + structuredClone.
 * 100% murni JS bebas DOM.
 */

/**
 * @typedef {import("./scoring.js").TabId} TabId
 * @typedef {import("./scoring.js").RoadmapFilter} RoadmapFilter
 *
 * @typedef {{
 *   input: string,
 *   option: string | null,
 *   checkedBoxes: Record<string, boolean>,
 *   answered: boolean,
 *   correct: boolean,
 *   showExplanation: boolean
 * }} ExerciseEntryState
 *
 * @typedef {{
 *   input: string,
 *   option: string | null,
 *   answered: boolean,
 *   correct: boolean,
 *   showHint: boolean,
 *   showExplanation: boolean,
 *   emptyWarning: boolean
 * }} QuestionEntryState
 *
 * @typedef {{
 *   activeTab: TabId,
 *   theme: 'light' | 'dark',
 *   activeTocId: string,
 *   showScrollTop: boolean,
 *   roadmapFilter: RoadmapFilter,
 *   expandedMeeting: number | null,
 *   exercises: Record<string, ExerciseEntryState>,
 *   evalAnswers: Record<string, string>,
 *   evalSubmitted: boolean,
 *   evalShowAllExp: boolean,
 *   evalOpenItems: Record<string, boolean>,
 *   activePaket: 'A' | 'B',
 *   paketStates: Record<string, QuestionEntryState>,
 *   activeUhPkg: 'paket1' | 'paket2',
 *   uhStates: Record<string, QuestionEntryState>,
 *   pendingReset: 'paket' | 'uh' | null
 * }} AppState
 */

/** @returns {ExerciseEntryState} */
export function createEmptyExerciseState() {
  return {
    input: "",
    option: null,
    checkedBoxes: {},
    answered: false,
    correct: false,
    showExplanation: false,
  };
}

/** @returns {QuestionEntryState} */
export function createEmptyQuestionState() {
  return {
    input: "",
    option: null,
    answered: false,
    correct: false,
    showHint: false,
    showExplanation: false,
    emptyWarning: false,
  };
}

/**
 * Membuat state awal aplikasi.
 * @param {'light' | 'dark'} [initialTheme]
 * @returns {AppState}
 */
export function createInitialState(initialTheme = "light") {
  return {
    activeTab: "materi",
    theme: initialTheme,
    activeTocId: "pengantar",
    showScrollTop: false,
    roadmapFilter: "All",
    expandedMeeting: null,
    exercises: {},
    evalAnswers: {},
    evalSubmitted: false,
    evalShowAllExp: false,
    evalOpenItems: {},
    activePaket: "A",
    paketStates: {},
    activeUhPkg: "paket1",
    uhStates: {},
    pendingReset: null,
  };
}

/**
 * Menghapus sekelompok kunci soal dari record state tanpa mengubah state paket lain.
 * @template T
 * @param {Record<string, T>} record
 * @param {readonly string[]} idsToRemove
 * @returns {Record<string, T>}
 */
export function omitStateKeys(record, idsToRemove) {
  const dropSet = new Set(idsToRemove);
  /** @type {Record<string, T>} */
  const next = {};
  for (const [key, value] of Object.entries(record)) {
    if (!dropSet.has(key)) next[key] = value;
  }
  return next;
}

/**
 * Membuat store reaktif terisolasi dengan salinan immutable.
 * @param {AppState} initialState
 */
export function createStore(initialState) {
  const bus = new EventTarget();
  let current = structuredClone(initialState);

  /** @returns {AppState} */
  function getState() {
    return structuredClone(current);
  }

  /** @param {(prev: AppState) => AppState} updater */
  function setState(updater) {
    const next = updater(structuredClone(current));
    current = structuredClone(next);
    bus.dispatchEvent(new CustomEvent("change", { detail: getState() }));
  }

  /**
   * @param {(state: AppState) => void} listener
   * @param {AbortSignal} [signal]
   */
  function subscribe(listener, signal) {
    bus.addEventListener(
      "change",
      (event) => {
        const custom = /** @type {CustomEvent<AppState>} */ (event);
        listener(custom.detail);
      },
      { signal },
    );
  }

  return { getState, setState, subscribe };
}

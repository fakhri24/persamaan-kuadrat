/**
 * Validator runtime murni untuk seluruh berkas data JSON dan nilai localStorage.
 * 100% bebas DOM.
 */

/**
 * @typedef {{ id: string, label: string, badge?: string }} TocItem
 * @typedef {{ label: string, target: string }} PetaChild
 * @typedef {{ tag: string, title: string, subtitle?: string, target: string, children: PetaChild[] }} PetaBranch
 * @typedef {{ label: string, body: string }} ExampleItem
 * @typedef {{
 *   toc: TocItem[],
 *   petaKonsep: PetaBranch[],
 *   examples51: ExampleItem[],
 *   examples52: ExampleItem[],
 *   examples53: ExampleItem[],
 *   examples54: ExampleItem[]
 * }} MateriData
 *
 * @typedef {{ key: string, text: string, math?: string }} OptionItem
 * @typedef {{ id: string, text: string, isCorrect: boolean }} CheckboxItem
 * @typedef {{
 *   id: string,
 *   questType?: 'main' | 'side',
 *   numberLabel: string,
 *   question: string,
 *   mathQuestion?: string,
 *   type: 'text' | 'options' | 'checkboxes',
 *   options?: OptionItem[],
 *   checkboxItems?: CheckboxItem[],
 *   correctAnswer?: string,
 *   acceptedAnswers?: string[],
 *   explanation: string
 * }} ExerciseItemData
 * @typedef {{
 *   latihan51: ExerciseItemData[],
 *   latihan52: ExerciseItemData[],
 *   latihan53: ExerciseItemData[],
 *   latihan54: ExerciseItemData[],
 *   latihan55: ExerciseItemData[]
 * }} ExercisesDataset
 *
 * @typedef {{
 *   id: number,
 *   question: string,
 *   mathFormula?: string,
 *   type: 'text' | 'options',
 *   options?: OptionItem[],
 *   correctAnswer: string,
 *   acceptedAnswers: string[],
 *   explanation: string
 * }} EvaluationQuestion
 *
 * @typedef {{
 *   meetingNumber: number,
 *   title: string,
 *   focus: string,
 *   standardTarget: 'Dasar' | 'TKA' | 'SNBT',
 *   duration: string,
 *   essentialGoals: string[],
 *   scaffoldingSteps: string[],
 *   mainQuests: string[],
 *   sideQuests: string[],
 *   teacherTips: string
 * }} MeetingPlan
 *
 * @typedef {{ tag: string, title: string, text: string, source?: string }} UhStimulus
 * @typedef {{
 *   id: string,
 *   number: number,
 *   isOptional: boolean,
 *   points: number,
 *   cognitiveLevel: string,
 *   categoryTag: string,
 *   stimulus?: UhStimulus,
 *   diagramType?: 'tangga' | 'persegi-panjang' | 'kolam-jalan',
 *   diagramConfig?: { panjangTangga: string, tinggiLabel: string, jarakLabel: string },
 *   persegiPanjangConfig?: { selisihLabel: string, luasLabel: string },
 *   kolamJalanConfig?: { luasKolamLabel: string, selisihLabel: string, lebarJalanLabel: string },
 *   question: string,
 *   mathPrompt?: string,
 *   type: 'text' | 'choice',
 *   options?: OptionItem[],
 *   correctAnswer: string,
 *   acceptedAnswers: string[],
 *   hint?: string,
 *   explanation: string
 * }} UhQuestion
 * @typedef {{
 *   paketA: UhQuestion[],
 *   paketB: UhQuestion[],
 *   uhPaket1: UhQuestion[],
 *   uhPaket2: UhQuestion[]
 * }} UhDataset
 */

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Memastikan nilai tema dari penyimpanan lokal selalu valid.
 * @param {unknown} raw
 * @param {boolean} prefersDark
 * @returns {'light' | 'dark'}
 */
export function parseStoredTheme(raw, prefersDark) {
  if (raw === "dark" || raw === "light") return raw;
  return prefersDark ? "dark" : "light";
}

/**
 * Memvalidasi struktur data materi-content.json.
 * @param {unknown} raw
 * @returns {MateriData}
 */
export function validateMateriData(raw) {
  if (!isRecord(raw) || !Array.isArray(raw.toc) || !Array.isArray(raw.petaKonsep)) {
    throw new Error("Berkas materi-content.json tidak valid.");
  }
  return /** @type {MateriData} */ (raw);
}

/**
 * Memvalidasi struktur data exercises.json.
 * @param {unknown} raw
 * @returns {ExercisesDataset}
 */
export function validateExercisesData(raw) {
  if (!isRecord(raw) || !Array.isArray(raw.latihan51) || !Array.isArray(raw.latihan55)) {
    throw new Error("Berkas exercises.json tidak valid.");
  }
  return /** @type {ExercisesDataset} */ (raw);
}

/**
 * Memvalidasi struktur data evaluation.json.
 * @param {unknown} raw
 * @returns {EvaluationQuestion[]}
 */
export function validateEvaluationData(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error("Berkas evaluation.json tidak valid.");
  }
  return /** @type {EvaluationQuestion[]} */ (raw);
}

/**
 * Memvalidasi struktur data roadmap.json.
 * @param {unknown} raw
 * @returns {MeetingPlan[]}
 */
export function validateRoadmapData(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error("Berkas roadmap.json tidak valid.");
  }
  return /** @type {MeetingPlan[]} */ (raw);
}

/**
 * Memvalidasi struktur data uh-exercises.json.
 * @param {unknown} raw
 * @returns {UhDataset}
 */
export function validateUhData(raw) {
  if (
    !isRecord(raw) ||
    !Array.isArray(raw.paketA) ||
    !Array.isArray(raw.paketB) ||
    !Array.isArray(raw.uhPaket1) ||
    !Array.isArray(raw.uhPaket2)
  ) {
    throw new Error("Berkas uh-exercises.json tidak valid.");
  }
  return /** @type {UhDataset} */ (raw);
}

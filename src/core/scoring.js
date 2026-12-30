import { isAnswerCorrect, isChoiceCorrect } from "./answer-check.js";

/** @typedef {'materi' | 'roadmap' | 'latihan' | 'uh'} TabId */
/** @typedef {'All' | 'Dasar' | 'TKA' | 'SNBT'} RoadmapFilter */
/** @typedef {{ id: number, type: 'text' | 'options', correctAnswer: string, acceptedAnswers: readonly string[] }} EvalItemLike */
/** @typedef {{ id: string, points: number, isOptional: boolean }} ScoredQuestionLike */
/** @typedef {{ answered: boolean, correct: boolean }} CheckRecord */

/** @type {readonly TabId[]} */
export const TAB_ORDER = ["materi", "roadmap", "latihan", "uh"];

/**
 * Menghitung tab berikutnya berdasarkan tombol navigasi keyboard ARIA tablist.
 * @param {TabId} currentTab
 * @param {string} key
 * @returns {TabId | null}
 */
export function getNextTabId(currentTab, key) {
  const index = TAB_ORDER.indexOf(currentTab);
  if (index === -1) return null;

  if (key === "ArrowRight") return TAB_ORDER[(index + 1) % TAB_ORDER.length];
  if (key === "ArrowLeft") return TAB_ORDER[(index - 1 + TAB_ORDER.length) % TAB_ORDER.length];
  if (key === "Home") return TAB_ORDER[0];
  if (key === "End") return TAB_ORDER[TAB_ORDER.length - 1];
  return null;
}

/**
 * Menghitung skor dan predikat Evaluasi 5 (17 soal).
 * @param {readonly EvalItemLike[]} questions
 * @param {Record<string, string>} answers
 * @returns {{ score: number, correctCount: number, total: number, tier: 'high' | 'mid' | 'low', headline: string }}
 */
export function computeEvaluationSummary(questions, answers) {
  let correctCount = 0;
  for (const q of questions) {
    const raw = answers[String(q.id)] ?? "";
    const ok =
      q.type === "options"
        ? isChoiceCorrect(raw, q.correctAnswer)
        : isAnswerCorrect(raw, q.correctAnswer, q.acceptedAnswers);
    if (ok) correctCount += 1;
  }

  const total = questions.length;
  const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  if (score >= 85) {
    return {
      score,
      correctCount,
      total,
      tier: "high",
      headline: "Luar Biasa! Penguasaan Sangat Tinggi",
    };
  }
  if (score >= 70) {
    return {
      score,
      correctCount,
      total,
      tier: "mid",
      headline: "Bagus! Kamu Sudah Memahami Materi",
    };
  }
  return {
    score,
    correctCount,
    total,
    tier: "low",
    headline: "Perlu Lebih Banyak Latihan",
  };
}

/**
 * Menghitung ringkasan skor Paket A atau Paket B.
 * @param {readonly ScoredQuestionLike[]} questions
 * @param {Record<string, CheckRecord>} checkedMap
 * @returns {{ totalPoints: number, earnedPoints: number, correctCount: number, answeredCount: number, totalQuestions: number }}
 */
export function computePaketSummary(questions, checkedMap) {
  let totalPoints = 0;
  let earnedPoints = 0;
  let correctCount = 0;
  let answeredCount = 0;

  for (const q of questions) {
    totalPoints += q.points;
    const state = checkedMap[q.id];
    if (!state) continue;
    if (state.answered) answeredCount += 1;
    if (state.correct) {
      earnedPoints += q.points;
      correctCount += 1;
    }
  }

  return {
    totalPoints,
    earnedPoints,
    correctCount,
    answeredCount,
    totalQuestions: questions.length,
  };
}

/**
 * Menghitung skor Ulangan Harian (10 wajib + 2 opsional bonus, KKM 75).
 * @param {readonly ScoredQuestionLike[]} questions
 * @param {Record<string, CheckRecord>} checkedMap
 * @param {number} [kkm]
 * @returns {{ wajibScore: number, bonusScore: number, totalScore: number, isPassed: boolean, remainingToPass: number, hasAnyAnswer: boolean }}
 */
export function computeUhSummary(questions, checkedMap, kkm = 75) {
  let wajibScore = 0;
  let bonusScore = 0;
  let hasAnyAnswer = false;

  for (const q of questions) {
    const state = checkedMap[q.id];
    if (!state) continue;
    if (state.answered) hasAnyAnswer = true;
    if (!state.correct) continue;
    if (q.isOptional) bonusScore += q.points;
    else wajibScore += q.points;
  }

  const totalScore = wajibScore + bonusScore;
  const isPassed = totalScore >= kkm;
  const remainingToPass = isPassed ? 0 : kkm - totalScore;
  return { wajibScore, bonusScore, totalScore, isPassed, remainingToPass, hasAnyAnswer };
}

/**
 * Menyaring daftar pertemuan roadmap berdasarkan target standar.
 * @template {{ standardTarget: 'Dasar' | 'TKA' | 'SNBT' }} T
 * @param {readonly T[]} meetings
 * @param {RoadmapFilter} filter
 * @returns {T[]}
 */
export function filterRoadmapMeetings(meetings, filter) {
  if (filter === "All") return structuredClone([...meetings]);
  return structuredClone(meetings.filter((item) => item.standardTarget === filter));
}

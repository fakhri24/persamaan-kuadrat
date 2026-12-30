/**
 * Pemeriksa jawaban matematika toleran terhadap variasi format penulisan siswa.
 * 100% murni JS bebas DOM.
 */

/**
 * Menormalisasi teks jawaban agar tahan spasi, huruf besar, tanda minus Unicode, dan koma desimal.
 * @param {string} value
 * @returns {string}
 */
export function normalizeAnswer(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\u2212\u2013\u2014]/g, "-")
    .replace(/\s+/g, "")
    .replace(/,/g, ".");
}

const DECIMAL_RE = /^-{0,1}\d+(\.\d+){0,1}$/;

/**
 * Mem-parse satu token bilangan (desimal, bulat, atau pecahan a/b).
 * @param {string} rawToken
 * @returns {number | null}
 */
export function parseNumericToken(rawToken) {
  const token = rawToken
    .replace(/[{}]/g, "")
    .replace(/^[a-z]\s*=\s*/, "")
    .replace(/\s+/g, "")
    .trim();

  if (DECIMAL_RE.test(token)) {
    return Number(token);
  }

  const fraction = token.match(/^(-{0,1}\d+)\/(-{0,1}\d+)$/);
  if (!fraction) return null;

  const numerator = Number(fraction[1]);
  const denominator = Number(fraction[2]);
  if (denominator === 0) return null;

  return numerator / denominator;
}

/**
 * Mengubah jawaban daftar bilangan (mis. "2 atau 5", "{2, 5}", "x = 2 dan x = 5") menjadi kunci himpunan terurut.
 * @param {string} value
 * @returns {string | null}
 */
export function toNumericSet(value) {
  let cleaned = String(value ?? "")
    .toLowerCase()
    .replace(/[{}]/g, "")
    .replace(/[\u2212\u2013\u2014]/g, "-");

  if (/\b(?:atau|dan)\b|[;|]/.test(cleaned)) {
    cleaned = cleaned.replace(/(\d),(\d)/g, "$1.$2");
  }

  const tokens = cleaned
    .split(/\s*(?:atau|dan|,|;|\|)\s*/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (tokens.length === 0) return null;

  /** @type {number[]} */
  const numbers = [];
  for (const token of tokens) {
    const parsed = parseNumericToken(token);
    if (parsed === null) return null;
    numbers.push(parsed);
  }

  return numbers
    .sort((a, b) => a - b)
    .map((num) => (Number.isInteger(num) ? String(num) : String(Math.round(num * 1e6) / 1e6)))
    .join(",");
}

/**
 * Memeriksa apakah jawaban teks siswa cocok dengan kunci atau daftar variasi yang diterima.
 * @param {string} userAnswer
 * @param {string} correctAnswer
 * @param {readonly string[]} [acceptedAnswers]
 * @returns {boolean}
 */
export function isAnswerCorrect(userAnswer, correctAnswer, acceptedAnswers = []) {
  const normalizedUser = normalizeAnswer(userAnswer);
  if (!normalizedUser) return false;

  const rawTargets = [correctAnswer, ...acceptedAnswers];
  const normalizedTargets = rawTargets.map(normalizeAnswer);
  if (normalizedTargets.includes(normalizedUser)) return true;

  const userSet = toNumericSet(userAnswer);
  if (userSet === null) return false;

  return rawTargets.some((target) => toNumericSet(target) === userSet);
}

/**
 * Memeriksa jawaban soal pilihan ganda (A-E).
 * @param {string | null | undefined} selectedKey
 * @param {string} correctKey
 * @returns {boolean}
 */
export function isChoiceCorrect(selectedKey, correctKey) {
  if (!selectedKey) return false;
  return selectedKey.trim().toUpperCase() === correctKey.trim().toUpperCase();
}

/**
 * Memeriksa jawaban soal kotak centang (multiple true/false).
 * @param {Record<string, boolean>} checkedMap
 * @param {readonly { id: string, isCorrect: boolean }[]} items
 * @returns {boolean}
 */
export function isCheckboxSetCorrect(checkedMap, items) {
  if (items.length === 0) return false;
  return items.every((item) => Boolean(checkedMap[item.id]) === item.isCorrect);
}

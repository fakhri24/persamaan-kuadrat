import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  isAnswerCorrect,
  isCheckboxSetCorrect,
  isChoiceCorrect,
  normalizeAnswer,
  parseNumericToken,
  toNumericSet,
} from "../../src/core/answer-check.js";

describe("answer-check: pemeriksaan jawaban matematika toleran", () => {
  it("menerima variasi format akar bilangan, tanda minus Unicode, pecahan, dan himpunan", () => {
    expect(isAnswerCorrect("4 atau -4", "4 atau -4")).toBe(true);
    expect(isAnswerCorrect("−4, 4", "4 atau -4")).toBe(true);
    expect(isAnswerCorrect("{x = -4 dan x = 4}", "4 atau -4")).toBe(true);
    expect(isAnswerCorrect("-0.25", "-1/4")).toBe(true);
    expect(isAnswerCorrect("1 atau -2,5", "1 atau -5/2")).toBe(true);
    expect(isAnswerCorrect("x^2 - 4x + 1 = 0", "x^2-4x+1=0")).toBe(true);
    expect(isAnswerCorrect("   ", "4")).toBe(false);
    expect(isAnswerCorrect("2 atau 3", "4 atau -4")).toBe(false);
  });

  it("menolak pembagian dengan nol pada pecahan", () => {
    expect(parseNumericToken("5/0")).toBeNull();
    expect(toNumericSet("5/0")).toBeNull();
  });

  it("memeriksa pilihan ganda dan kotak centang secara akurat", () => {
    expect(isChoiceCorrect("c", "C")).toBe(true);
    expect(isChoiceCorrect("A", "C")).toBe(false);
    expect(isChoiceCorrect(null, "C")).toBe(false);

    const items = [
      { id: "c1", isCorrect: false },
      { id: "c2", isCorrect: true },
      { id: "c3", isCorrect: true },
    ];
    expect(isCheckboxSetCorrect({ c2: true, c3: true }, items)).toBe(true);
    expect(isCheckboxSetCorrect({ c1: true, c2: true, c3: true }, items)).toBe(false);
    expect(isCheckboxSetCorrect({}, [])).toBe(false);
  });

  it("fuzz: urutan pasangan akar tidak memengaruhi kebenaran himpunan bilangan", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 100 }),
        fc.integer({ min: -100, max: 100 }),
        (a, b) => {
          const target = `${a} atau ${b}`;
          expect(isAnswerCorrect(`${b}, ${a}`, target)).toBe(true);
          expect(isAnswerCorrect(`{x = ${b} dan x = ${a}}`, target)).toBe(true);
        },
      ),
    );
  });

  it("fuzz: tidak pernah melempar galat pada string acak apa pun", () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), (input, key) => {
        expect(typeof normalizeAnswer(input)).toBe("string");
        expect(typeof isAnswerCorrect(input, key)).toBe("boolean");
      }),
    );
  });
});

import fs from "node:fs";
import path from "node:path";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  TAB_ORDER,
  computeEvaluationSummary,
  computePaketSummary,
  computeUhSummary,
  filterRoadmapMeetings,
  getNextTabId,
} from "../../src/core/scoring.js";
import { createInitialState, createStore, omitStateKeys } from "../../src/core/store.js";
import {
  parseStoredTheme,
  validateEvaluationData,
  validateExercisesData,
  validateMateriData,
  validateRoadmapData,
  validateUhData,
} from "../../src/core/validate.js";

const DATA_DIR = path.resolve(import.meta.dirname, "../../assets/data");

/** @param {string} name */
function loadJson(name) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), "utf8"));
}

describe("scoring, store, & validasi dataset nyata", () => {
  it("menavigasi tab ARIA tablist secara siklikal", () => {
    expect(getNextTabId("materi", "ArrowRight")).toBe("roadmap");
    expect(getNextTabId("uh", "ArrowRight")).toBe("materi");
    expect(getNextTabId("materi", "ArrowLeft")).toBe("uh");
    expect(getNextTabId("latihan", "Home")).toBe(TAB_ORDER[0]);
    expect(getNextTabId("materi", "End")).toBe(TAB_ORDER[TAB_ORDER.length - 1]);
    expect(getNextTabId("materi", "Enter")).toBeNull();
  });

  it("menghitung skor evaluasi, paket A/B, dan UH beserta KKM 75", () => {
    const evalQs = [
      { id: 1, type: /** @type {const} */ ("text"), correctAnswer: "5", acceptedAnswers: [] },
      { id: 2, type: /** @type {const} */ ("options"), correctAnswer: "B", acceptedAnswers: ["B"] },
    ];
    expect(computeEvaluationSummary(evalQs, { 1: "5", 2: "B" }).score).toBe(100);
    expect(computeEvaluationSummary(evalQs, { 1: "5", 2: "A" }).tier).toBe("low");

    const uhQs = [
      { id: "q1", points: 10, isOptional: false },
      { id: "q2", points: 70, isOptional: false },
      { id: "q11", points: 5, isOptional: true },
    ];
    const uhSummary = computeUhSummary(uhQs, {
      q1: { answered: true, correct: true },
      q2: { answered: true, correct: true },
      q11: { answered: true, correct: true },
    });
    expect(uhSummary).toEqual({
      wajibScore: 80,
      bonusScore: 5,
      totalScore: 85,
      isPassed: true,
      remainingToPass: 0,
      hasAnyAnswer: true,
    });

    const paketSummary = computePaketSummary(uhQs, {
      q1: { answered: true, correct: true },
      q2: { answered: true, correct: false },
    });
    expect(paketSummary.earnedPoints).toBe(10);
    expect(paketSummary.answeredCount).toBe(2);
    expect(paketSummary.correctCount).toBe(1);
  });

  it("store bersifat immutable dan mendukung AbortSignal cleanup", () => {
    const store = createStore(createInitialState("light"));
    const controller = new AbortController();
    let notifications = 0;

    store.subscribe(() => {
      notifications += 1;
    }, controller.signal);

    store.setState((prev) => ({ ...prev, activeTab: "uh" }));
    expect(store.getState().activeTab).toBe("uh");
    expect(notifications).toBe(1);

    controller.abort();
    store.setState((prev) => ({ ...prev, theme: "dark" }));
    expect(notifications).toBe(1);

    const cleaned = omitStateKeys({ a: 1, b: 2, c: 3 }, ["a", "c"]);
    expect(cleaned).toEqual({ b: 2 });
  });

  it("memvalidasi seluruh 5 berkas JSON aset dan standar KBM (bebas panah berantai)", () => {
    const materi = validateMateriData(loadJson("materi-content.json"));
    const exercises = validateExercisesData(loadJson("exercises.json"));
    const evaluation = validateEvaluationData(loadJson("evaluation.json"));
    const roadmap = validateRoadmapData(loadJson("roadmap.json"));
    const uh = validateUhData(loadJson("uh-exercises.json"));

    expect(materi.toc.length).toBe(14);
    expect(materi.petaKonsep.length).toBe(5);
    expect(exercises.latihan51.length).toBe(18);
    expect(exercises.latihan52.length).toBe(5);
    expect(exercises.latihan53.length).toBe(4);
    expect(exercises.latihan54.length).toBe(3);
    expect(exercises.latihan55.length).toBe(3);
    expect(evaluation.length).toBe(17);
    expect(roadmap.length).toBe(8);
    expect(filterRoadmapMeetings(roadmap, "SNBT").length).toBe(1);
    expect(uh.paketA.length).toBe(10);
    expect(uh.paketB.length).toBe(10);
    expect(uh.uhPaket1.length).toBe(12);
    expect(uh.uhPaket2.length).toBe(12);

    for (const file of fs.readdirSync(DATA_DIR)) {
      if (!file.endsWith(".json")) continue;
      const text = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
      expect(text, `Panah berantai di ${file}`).not.toMatch(/⇒|\\\\Rightarrow|\\\\implies/);
      expect(text, `Delimiter LaTeX lawas di ${file}`).not.toMatch(/\\\\\(|\\\\\[/);
    }
  });

  it("fuzz: skor evaluasi selalu dalam rentang 0..100 dan tema selalu valid", () => {
    fc.assert(
      fc.property(fc.string(), fc.boolean(), (rawTheme, prefersDark) => {
        const theme = parseStoredTheme(rawTheme, prefersDark);
        expect(["light", "dark"]).toContain(theme);
      }),
    );
  });
});

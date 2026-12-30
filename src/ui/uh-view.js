import { computeUhSummary } from "../core/scoring.js";
import { el, qs } from "./dom.js";
import { buildQuestionCard } from "./question-card-view.js";

/** @typedef {import("../core/validate.js").UhDataset} UhDataset */
/** @typedef {import("../core/store.js").AppState} AppState */

/** @param {string} label @param {string} value @returns {HTMLElement} */
function scoreTile(label, value) {
  const tile = el("div", { data: { ui: "score-tile" } });
  tile.append(
    el("div", { data: { ui: "score-tile-label" }, text: label }),
    el("div", { data: { ui: "score-tile-val" }, text: value }),
  );
  return tile;
}

/**
 * Merender Tab 4: Ulangan Harian (Paket 1 Utama & Paket 2 Susulan).
 * @param {UhDataset} data
 * @param {AppState} state
 */
export function renderUhSection(data, state) {
  const root = qs(document, '[data-ui="panel-uh"]');
  const isP1 = state.activeUhPkg === "paket1";
  const questions = isP1 ? data.uhPaket1 : data.uhPaket2;
  const pkgLabel = isP1 ? "Paket 1 (UH Utama)" : "Paket 2 (UH Susulan)";
  const summary = computeUhSummary(questions, state.uhStates, 75);

  const banner = el("section", { data: { ui: "banner-panel" } });
  banner.append(
    el("span", {
      data: { ui: "pill-badge", tone: "banner" },
      text: `Evaluasi Resmi Bab 5 • ${pkgLabel}`,
    }),
    el("h1", { data: { ui: "banner-title" }, text: "Ulangan Harian Persamaan Kuadrat" }),
    el("p", {
      text: "Format resmi evaluasi: 10 Soal Wajib (maksimal 100 poin) + 2 Soal Opsional (maksimal +10 bonus poin) dengan zona Sweet Spot.",
    }),
  );

  const switcher = el("div", {
    attrs: { role: "group", "aria-label": "Pilih paket Ulangan Harian" },
    data: { ui: "filter-bar" },
  });
  switcher.append(
    el("button", {
      attrs: { type: "button", "aria-pressed": String(isP1) },
      data: {
        ui: "btn",
        variant: "banner",
        state: isP1 ? "active" : "idle",
        action: "switch-uh-pkg",
        pkg: "paket1",
      },
      text: "Paket 1 — UH Utama (12 Soal)",
    }),
    el("button", {
      attrs: { type: "button", "aria-pressed": String(!isP1) },
      data: {
        ui: "btn",
        variant: "banner",
        state: !isP1 ? "active" : "idle",
        action: "switch-uh-pkg",
        pkg: "paket2",
      },
      text: "Paket 2 — UH Susulan (12 Soal)",
    }),
  );
  banner.append(switcher);

  const scorecard = el("div", { attrs: { "aria-live": "polite" }, data: { ui: "scorecard-grid" } });
  scorecard.append(
    scoreTile("Soal Wajib (1-10)", `${summary.wajibScore} / 100`),
    scoreTile("Bonus Opsional (11-12)", `+${summary.bonusScore} / 10`),
    scoreTile("Total Skor Akhir", `${summary.totalScore} / 110`),
    scoreTile(
      "Status KKM (75)",
      summary.isPassed ? "Lulus KKM" : `Perlu ${summary.remainingToPass} poin`,
    ),
  );
  banner.append(scorecard);

  if (summary.hasAnyAnswer) {
    const resetRow = el("div", { data: { ui: "filter-bar" } });
    resetRow.append(
      el("button", {
        attrs: { type: "button" },
        data: { ui: "btn", variant: "banner", action: "request-reset-uh" },
        text: `Reset Jawaban ${pkgLabel}`,
      }),
    );
    banner.append(resetRow);
  }

  const rules = el("div", { data: { ui: "callout-box", variant: "definition" } });
  const primaryPdf = isP1 ? "uh-soal.pdf" : "uh-paket-2-soal.pdf";
  const secondaryPdf = isP1 ? "uh-paket-2-soal.pdf" : "uh-soal.pdf";
  rules.append(
    el("h2", { text: `Ketentuan Pengerjaan Ulangan Harian (${pkgLabel})` }),
    el("p", {
      text: "1. Kerjakan Soal Wajib 1 s.d. 10 terlebih dahulu (masing-masing 10 poin, total 100 poin).",
    }),
    el("p", {
      text: "2. Soal 11 & 12 bersifat OPSIONAL (+5 poin bonus tiap soal) untuk menambah nilai atau mengompensasi kesalahan soal wajib.",
    }),
  );
  const dlRow = el("div", { data: { ui: "card-badges" } });
  dlRow.append(
    el("a", {
      attrs: { href: `./assets/downloads/${primaryPdf}`, download: primaryPdf },
      data: { ui: "btn", variant: "primary" },
      text: isP1 ? "Unduh Soal UH Paket 1 Utama (PDF)" : "Unduh Soal UH Paket 2 Susulan (PDF)",
    }),
    el("a", {
      attrs: { href: `./assets/downloads/${secondaryPdf}`, download: secondaryPdf },
      data: { ui: "download-link" },
      text: isP1 ? "Unduh Paket 2 Susulan (PDF)" : "Unduh Paket 1 Utama (PDF)",
    }),
  );
  rules.append(dlRow);

  const cards = questions.map((q) => buildQuestionCard(q, "uh", state.uhStates[q.id]));

  const recap = el("div", { data: { ui: "surface-card" } });
  const recapRow = el("div", { data: { ui: "mode-bar" } });
  const recapLeft = el("div");
  recapLeft.append(
    el("h2", { text: "Rekap Hasil Ulangan Harian" }),
    el("p", {
      text: `Wajib: ${summary.wajibScore}/100 • Bonus: +${summary.bonusScore}/10 • Total Akhir: ${summary.totalScore}/110`,
    }),
  );
  recapRow.append(
    recapLeft,
    el("button", {
      attrs: { type: "button" },
      data: { ui: "btn", variant: "primary", action: "celebrate-uh" },
      text: "Rayakan Hasil Belajar!",
    }),
  );
  recap.append(recapRow);

  root.replaceChildren(banner, rules, ...cards, recap);
}

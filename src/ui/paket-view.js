import { computePaketSummary } from "../core/scoring.js";
import { el, qs } from "./dom.js";
import { buildQuestionCard } from "./question-card-view.js";

/** @typedef {import("../core/validate.js").UhDataset} UhDataset */
/** @typedef {import("../core/store.js").AppState} AppState */

/**
 * Merender Tab 3: Paket Latihan A & Paket B.
 * @param {UhDataset} data
 * @param {AppState} state
 */
export function renderPaketSection(data, state) {
  const root = qs(document, '[data-ui="panel-latihan"]');
  const isA = state.activePaket === "A";
  const questions = isA ? data.paketA : data.paketB;
  const summary = computePaketSummary(questions, state.paketStates);

  const banner = el("section", { data: { ui: "banner-panel" } });
  banner.append(
    el("span", {
      data: { ui: "pill-badge", tone: "banner" },
      text: "Latihan Berpasangan & Setara",
    }),
    el("h1", { data: { ui: "banner-title" }, text: "Latihan Ulangan Harian: Paket A & Paket B" }),
    el("p", {
      text: "Paket A dipelajari bersama di kelas dengan bantuan petunjuk bertahap (guided mode), sedangkan Paket B untuk latihan mandiri di rumah dengan variasi angka dan konteks setara.",
    }),
  );

  const switcher = el("div", {
    attrs: { role: "group", "aria-label": "Pilih paket latihan" },
    data: { ui: "filter-bar" },
  });
  switcher.append(
    el("button", {
      attrs: { type: "button", "aria-pressed": String(isA) },
      data: {
        ui: "btn",
        variant: "banner",
        state: isA ? "active" : "idle",
        action: "switch-paket",
        paket: "A",
      },
      text: "Paket A (Dikerjakan Bersama di Kelas)",
    }),
    el("button", {
      attrs: { type: "button", "aria-pressed": String(!isA) },
      data: {
        ui: "btn",
        variant: "banner",
        state: !isA ? "active" : "idle",
        action: "switch-paket",
        paket: "B",
      },
      text: "Paket B (Belajar Mandiri di Rumah)",
    }),
  );
  banner.append(switcher);

  const bar = el("div", { data: { ui: "surface-card" } });
  const barRow = el("div", { data: { ui: "mode-bar" } });
  const info = el("div");
  const pdfName = isA ? "paket-a-soal.pdf" : "paket-b-soal.pdf";
  info.append(
    el("h2", {
      text: isA ? "Mode Kelas Terpandu (Paket A)" : "Mode Belajar Mandiri (Paket B)",
    }),
    el("p", {
      text: isA
        ? "Gunakan tombol Petunjuk (Hint) jika mengalami kendala, lalu diskusikan langkah penyelesaian bersama teman atau guru."
        : "Kerjakan secara mandiri tanpa petunjuk untuk menguji kesiapanmu sebelum Ulangan Harian.",
    }),
    el("a", {
      attrs: { href: `./assets/downloads/${pdfName}`, download: pdfName },
      data: { ui: "download-link" },
      text: `Unduh soal Paket ${state.activePaket} (PDF, 2 halaman)`,
    }),
  );

  const scoreGroup = el("div", { data: { ui: "card-badges" } });
  const scorePill = el("div", { attrs: { "aria-live": "polite" }, data: { ui: "score-pill-box" } });
  scorePill.append(
    el("strong", { text: `Skor: ${summary.earnedPoints} / ${summary.totalPoints}` }),
    el("span", {
      data: { ui: "pill-badge", tone: "main" },
      text: `${summary.correctCount} / ${summary.totalQuestions} Benar`,
    }),
  );
  scoreGroup.append(scorePill);

  if (summary.answeredCount > 0) {
    scoreGroup.append(
      el("button", {
        attrs: {
          type: "button",
          "aria-label": `Reset Paket ${state.activePaket} — seluruh jawaban`,
        },
        data: { ui: "btn", action: "request-reset-paket" },
        text: `Reset Paket ${state.activePaket}`,
      }),
    );
  }
  barRow.append(info, scoreGroup);
  bar.append(barRow);

  const mode = isA ? "guided" : "independent";
  const cards = questions.map((q) => buildQuestionCard(q, mode, state.paketStates[q.id]));

  root.replaceChildren(banner, bar, ...cards);
}

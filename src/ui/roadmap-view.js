import { filterRoadmapMeetings } from "../core/scoring.js";
import { el, qs } from "./dom.js";

/** @typedef {import("../core/validate.js").MeetingPlan} MeetingPlan */
/** @typedef {import("../core/scoring.js").RoadmapFilter} RoadmapFilter */
/** @typedef {import("../core/store.js").AppState} AppState */

/** @type {readonly { id: RoadmapFilter, label: string }[]} */
const FILTERS = [
  { id: "All", label: "Semua Pertemuan (8)" },
  { id: "Dasar", label: "Fokus: Dasar" },
  { id: "TKA", label: "Fokus: TKA" },
  { id: "SNBT", label: "Fokus: SNBT" },
];

/** @param {string} title @param {readonly string[]} items @param {string} [tone] @returns {HTMLElement} */
function buildBulletCard(title, items, tone) {
  const box = el("div", { data: { ui: "callout-box", variant: tone ?? "formula" } });
  box.append(el("div", { data: { ui: "explanation-title" }, text: title }));
  const ul = document.createElement("ul");
  for (const text of items) {
    ul.append(el("li", { text }));
  }
  box.append(ul);
  return box;
}

/**
 * Membangun satu kartu pertemuan pada Alur 8 Pertemuan.
 * @param {MeetingPlan} plan
 * @param {boolean} isExpanded
 * @returns {HTMLElement}
 */
function buildMeetingCard(plan, isExpanded) {
  const card = el("article", { data: { ui: "question-card" } });
  const headBtn = el("button", {
    attrs: {
      type: "button",
      "aria-expanded": String(isExpanded),
    },
    data: {
      ui: "roadmap-card-head",
      action: "toggle-meeting",
      meeting: String(plan.meetingNumber),
    },
  });

  const left = el("div", { data: { ui: "card-badges" } });
  left.append(el("span", { data: { ui: "q-number-badge" }, text: `P${plan.meetingNumber}` }));
  const meta = el("div");
  const badgeRow = el("div", { data: { ui: "card-badges" } });
  badgeRow.append(
    el("span", {
      data: { ui: "pill-badge", tone: plan.standardTarget },
      text: `Standar ${plan.standardTarget}`,
    }),
    el("span", { data: { ui: "pill-badge" }, text: plan.duration }),
  );
  meta.append(badgeRow, el("h2", { text: plan.title }));
  left.append(meta);

  const toggleLabel = el("span", {
    data: { ui: "pill-badge" },
    text: isExpanded ? "Tutup Rincian ▲" : "Buka Rincian ▼",
  });
  headBtn.append(left, toggleLabel);
  card.append(headBtn, el("p", { text: `Fokus Pembahasan: ${plan.focus}` }));

  if (isExpanded) {
    const grid1 = el("div", { data: { ui: "two-col-grid" } });
    grid1.append(
      buildBulletCard("Target Capaian Esensial", plan.essentialGoals),
      buildBulletCard("Tahapan Scaffolding Siswa", plan.scaffoldingSteps),
    );
    const grid2 = el("div", { data: { ui: "two-col-grid" } });
    grid2.append(
      buildBulletCard("Main Quest (Wajib Seluruh Siswa)", plan.mainQuests, "summary"),
      buildBulletCard("Side Quest (Pengayaan Siswa Cepat)", plan.sideQuests, "warn"),
    );
    const tips = el("div", {
      data: { ui: "callout-box", variant: "definition" },
      text: `Tips Pedagogis Guru: ${plan.teacherTips}`,
    });
    card.append(grid1, grid2, tips);
  }

  return card;
}

/**
 * Merender Tab 2: Alur 8 Pertemuan.
 * @param {readonly MeetingPlan[]} meetings
 * @param {AppState} state
 */
export function renderRoadmapSection(meetings, state) {
  const root = qs(document, '[data-ui="panel-roadmap"]');

  const banner = el("section", { data: { ui: "banner-panel" } });
  banner.append(
    el("span", {
      data: { ui: "pill-badge", tone: "banner" },
      text: "Panduan Pembelajaran & Kurikulum",
    }),
    el("h1", { data: { ui: "banner-title" }, text: "Peta Alur Pembelajaran (8 Pertemuan)" }),
    el("p", {
      text: "Struktur alur materi berjenjang (scaffolding) dari pemahaman konsep dasar hingga standar TKA dan SNBT, lengkap dengan Main Quest (wajib) dan Side Quest (pengayaan).",
    }),
  );

  const filterBar = el("div", {
    attrs: { role: "group", "aria-label": "Filter standar pertemuan" },
    data: { ui: "filter-bar" },
  });
  for (const item of FILTERS) {
    const active = state.roadmapFilter === item.id;
    filterBar.append(
      el("button", {
        attrs: { type: "button", "aria-pressed": String(active) },
        data: {
          ui: "btn",
          variant: "banner",
          state: active ? "active" : "idle",
          action: "filter-roadmap",
          filter: item.id,
        },
        text: item.label,
      }),
    );
  }
  banner.append(filterBar);

  const sweetSpot = el("div", { data: { ui: "callout-box", variant: "warn" } });
  sweetSpot.append(
    el("strong", { text: 'Strategi Pedagogis "Sweet Spot":' }),
    el("p", {
      text: "Siswa lambat-sedang difasilitasi melalui Main Quest terstruktur, sedangkan siswa cepat langsung ditantang dengan Side Quest analitis tanpa menunggu seluruh kelas selesai.",
    }),
  );

  const filtered = filterRoadmapMeetings(meetings, state.roadmapFilter);
  const cards = filtered.map((plan) =>
    buildMeetingCard(plan, state.expandedMeeting === plan.meetingNumber),
  );

  root.replaceChildren(banner, sweetSpot, ...cards);
}

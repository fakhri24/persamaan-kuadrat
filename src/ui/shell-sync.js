import { TAB_ORDER } from "../core/scoring.js";
import { qs } from "./dom.js";
import { syncTocView } from "./toc-view.js";

/** @typedef {import("../core/store.js").AppState} AppState */
/** @typedef {import("../core/scoring.js").TabId} TabId */

/** @param {'light' | 'dark'} theme */
export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  qs(document, '[data-ref="theme-toggle-btn"]').textContent = theme === "dark" ? "☀" : "☾";
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Abaikan jika penyimpanan lokal dinonaktifkan peramban.
  }
}

/** @param {TabId} tabId @param {TabId} activeTab */
function syncSingleTab(tabId, activeTab) {
  const isActive = activeTab === tabId;
  const btn = document.getElementById(`tab-${tabId}`);
  if (btn instanceof HTMLElement) {
    btn.setAttribute("aria-selected", String(isActive));
    btn.tabIndex = isActive ? 0 : -1;
    btn.dataset.state = isActive ? "active" : "idle";
  }
  const panel = document.getElementById(`panel-${tabId}`);
  if (panel instanceof HTMLElement) {
    panel.dataset.state = isActive ? "visible" : "hidden";
  }
}

/** @param {AppState} state @param {AppState | null} prev */
export function renderShell(state, prev) {
  if (!prev || prev.theme !== state.theme) applyTheme(state.theme);
  if (!prev || prev.activeTab !== state.activeTab) {
    qs(document, '[data-ui="app-shell"]').dataset.tab = state.activeTab;
    for (const tabId of TAB_ORDER) syncSingleTab(tabId, state.activeTab);
  }
  const tocChanged =
    !prev ||
    prev.activeTab !== state.activeTab ||
    prev.activeTocId !== state.activeTocId ||
    prev.showScrollTop !== state.showScrollTop;
  if (tocChanged) syncTocView(state);
}

/** @param {AppState} state @param {AppState | null} prev */
export function needsEvalRender(state, prev) {
  if (!prev) return true;
  return (
    prev.evalSubmitted !== state.evalSubmitted ||
    prev.evalShowAllExp !== state.evalShowAllExp ||
    JSON.stringify(prev.evalOpenItems) !== JSON.stringify(state.evalOpenItems)
  );
}

/** @param {AppState} state @param {AppState | null} prev */
export function needsRoadmapRender(state, prev) {
  if (!prev) return true;
  return (
    prev.roadmapFilter !== state.roadmapFilter || prev.expandedMeeting !== state.expandedMeeting
  );
}

/** @param {AppState} state @param {AppState | null} prev */
export function needsPaketRender(state, prev) {
  if (!prev) return true;
  return (
    prev.activePaket !== state.activePaket ||
    JSON.stringify(prev.paketStates) !== JSON.stringify(state.paketStates)
  );
}

/** @param {AppState} state @param {AppState | null} prev */
export function needsUhRender(state, prev) {
  if (!prev) return true;
  return (
    prev.activeUhPkg !== state.activeUhPkg ||
    JSON.stringify(prev.uhStates) !== JSON.stringify(state.uhStates)
  );
}

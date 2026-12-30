import { cloneTemplate, qs, qsTemplate } from "./dom.js";

/** @typedef {import("../core/validate.js").TocItem} TocItem */
/** @typedef {import("../core/store.js").AppState} AppState */

/**
 * Mengisi satu daftar navigasi Daftar Isi (desktop atau seluler).
 * @param {HTMLElement} listEl
 * @param {readonly TocItem[]} items
 * @param {HTMLTemplateElement} tpl
 */
function populateTocList(listEl, items, tpl) {
  const nodes = items.map((item) => {
    const btn = cloneTemplate(tpl);
    btn.dataset.target = item.id;
    qs(btn, '[data-ref="toc-label"]').textContent = item.label;
    const badge = qs(btn, '[data-ref="toc-badge"]');
    if (item.badge) {
      badge.textContent = item.badge;
      badge.dataset.state = "visible";
    }
    return btn;
  });
  listEl.replaceChildren(...nodes);
}

/**
 * Membangun tombol Daftar Isi pada sidebar desktop dan laci seluler.
 * @param {readonly TocItem[]} items
 */
export function mountTocLists(items) {
  const tpl = qsTemplate(document, '[data-ui="toc-link-template"]');
  populateTocList(qs(document, '[data-ref="toc-desktop-list"]'), items, tpl);
  populateTocList(qs(document, '[data-ref="toc-mobile-list"]'), items, tpl);
}

/**
 * Menyelaraskan sorotan tautan Daftar Isi aktif, visibilitas sidebar, dan tombol gulir ke atas.
 * @param {AppState} state
 */
export function syncTocView(state) {
  const isMateri = state.activeTab === "materi";
  const sidebar = qs(document, '[data-ui="toc-sidebar"]');
  sidebar.dataset.state = isMateri ? "open" : "hidden";

  const mobileTrigger = qs(document, '[data-ref="toc-mobile-btn"]');
  mobileTrigger.dataset.state = isMateri ? "visible" : "hidden";

  const scrollBtn = qs(document, '[data-ref="scroll-top-btn"]');
  const allowScrollBtn = state.activeTab === "materi" || state.activeTab === "roadmap";
  scrollBtn.dataset.state = allowScrollBtn && state.showScrollTop ? "visible" : "hidden";

  const allLinks = document.querySelectorAll('[data-action="jump-anchor"]');
  for (const node of allLinks) {
    if (!(node instanceof HTMLElement)) continue;
    node.dataset.state = node.dataset.target === state.activeTocId ? "active" : "idle";
  }
}

/**
 * Mendeteksi bagian Daftar Isi yang sedang terlihat saat halaman digulir.
 * @param {readonly TocItem[]} items
 * @returns {string}
 */
export function detectActiveTocId(items) {
  const scrollPos = window.scrollY + 180;
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const section = document.getElementById(items[i].id);
    if (section && section.offsetTop <= scrollPos) {
      return items[i].id;
    }
  }
  return items[0]?.id ?? "pengantar";
}

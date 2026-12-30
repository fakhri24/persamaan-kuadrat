/**
 * Utilitas DOM & SVG aman berbasis Kontrak 5-Data (bebas innerHTML & classList).
 */

/**
 * @typedef {{
 *   render: (tex: string, el: HTMLElement, opts: { displayMode: boolean, throwOnError: boolean, strict: boolean }) => void
 * }} KatexGlobal
 */

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Mengambil HTMLElement wajib dari root.
 * @param {ParentNode} root
 * @param {string} selector
 * @returns {HTMLElement}
 */
export function qs(root, selector) {
  const found = root.querySelector(selector);
  if (!(found instanceof HTMLElement)) {
    throw new Error(`Elemen wajib tidak ditemukan: ${selector}`);
  }
  return found;
}

/**
 * Mengambil HTMLButtonElement wajib dari root.
 * @param {ParentNode} root
 * @param {string} selector
 * @returns {HTMLButtonElement}
 */
export function qsButton(root, selector) {
  const found = root.querySelector(selector);
  if (!(found instanceof HTMLButtonElement)) {
    throw new Error(`Tombol wajib tidak ditemukan: ${selector}`);
  }
  return found;
}

/**
 * Mengambil HTMLDialogElement wajib dari root.
 * @param {ParentNode} root
 * @param {string} selector
 * @returns {HTMLDialogElement}
 */
export function qsDialog(root, selector) {
  const found = root.querySelector(selector);
  if (!(found instanceof HTMLDialogElement)) {
    throw new Error(`Dialog wajib tidak ditemukan: ${selector}`);
  }
  return found;
}

/**
 * Mengambil HTMLTemplateElement wajib dari root.
 * @param {ParentNode} root
 * @param {string} selector
 * @returns {HTMLTemplateElement}
 */
export function qsTemplate(root, selector) {
  const found = root.querySelector(selector);
  if (!(found instanceof HTMLTemplateElement)) {
    throw new Error(`Template wajib tidak ditemukan: ${selector}`);
  }
  return found;
}

/**
 * Menduplikasi elemen akar dari <template>.
 * @param {HTMLTemplateElement} templateEl
 * @returns {HTMLElement}
 */
export function cloneTemplate(templateEl) {
  const fragment = templateEl.content.cloneNode(true);
  if (
    !(fragment instanceof DocumentFragment) ||
    !(fragment.firstElementChild instanceof HTMLElement)
  ) {
    throw new Error("Template harus memiliki satu elemen akar valid.");
  }
  return fragment.firstElementChild;
}

/**
 * Membuat elemen HTML dengan atribut data-* tanpa menyentuh className/classList.
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {{ data?: Record<string, string>, attrs?: Record<string, string>, text?: string }} [opts]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function el(tag, opts = {}) {
  const node = document.createElement(tag);
  if (opts.data) {
    for (const [key, value] of Object.entries(opts.data)) {
      node.dataset[key] = value;
    }
  }
  if (opts.attrs) {
    for (const [key, value] of Object.entries(opts.attrs)) {
      node.setAttribute(key, value);
    }
  }
  if (opts.text !== undefined) {
    node.textContent = opts.text;
  }
  return node;
}

/**
 * Membuat elemen SVG vektor murni dengan createElementNS.
 * @param {string} tag
 * @param {Record<string, string | number>} attrs
 * @param {string} [text]
 * @returns {SVGElement}
 */
export function svgEl(tag, attrs, text) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, String(value));
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

/**
 * Merender satu rumus KaTeX ke elemen target secara aman tanpa innerHTML.
 * @param {HTMLElement} target
 * @param {string} tex
 * @param {boolean} displayMode
 */
export function renderKatexNode(target, tex, displayMode) {
  const host = /** @type {typeof globalThis & { katex?: KatexGlobal }} */ (globalThis);
  const sanitized = tex.replace(/\\+([a-zA-Z]+)/g, (_, cmd) => `\\${cmd}`);
  if (host.katex && typeof host.katex.render === "function") {
    host.katex.render(sanitized, target, { displayMode, throwOnError: false, strict: false });
    return;
  }
  target.textContent = displayMode ? `$$${sanitized}$$` : `$${sanitized}$`;
}

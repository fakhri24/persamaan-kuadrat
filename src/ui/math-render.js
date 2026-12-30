import { el, renderKatexNode } from "./dom.js";

const BLOCK_MATH_RE = /(\$\$[\s\S]+?\$\$)/g;
const BOLD_PART = "\\*\\*(?:[^*]|\\$[^$]*\\$)+?\\*\\*";
const ITALIC_PART = "\\*(?:[^*$]|\\$[^$]*\\$)+?\\*";
const INLINE_MATH_PART = "\\$[^$\\n]+?\\$";
const INLINE_RE = new RegExp(`(${BOLD_PART}|${ITALIC_PART}|${INLINE_MATH_PART})`, "g");
const MATH_ONLY_RE = new RegExp(`(${INLINE_MATH_PART})`, "g");

/** @param {string} text @returns {Node[]} */
function buildMathOnlyNodes(text) {
  /** @type {Node[]} */
  const nodes = [];
  for (const part of text.split(MATH_ONLY_RE)) {
    if (!part) continue;
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      const span = el("span", { data: { ui: "math-inline" } });
      renderKatexNode(span, part.slice(1, -1).trim(), false);
      nodes.push(span);
    } else {
      nodes.push(document.createTextNode(part));
    }
  }
  return nodes;
}

/** @param {string} token @returns {Node} */
function renderInlineToken(token) {
  if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
    const strong = document.createElement("strong");
    strong.append(...buildMathOnlyNodes(token.slice(2, -2)));
    return strong;
  }
  if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
    const em = document.createElement("em");
    em.append(...buildMathOnlyNodes(token.slice(1, -1)));
    return em;
  }
  if (token.startsWith("$") && token.endsWith("$") && token.length > 2) {
    const span = el("span", { data: { ui: "math-inline" } });
    renderKatexNode(span, token.slice(1, -1).trim(), false);
    return span;
  }
  return document.createTextNode(token);
}

/** @param {string} line @returns {Node[]} */
function buildInlineNodes(line) {
  /** @type {Node[]} */
  const nodes = [];
  for (const token of line.split(INLINE_RE)) {
    if (token) nodes.push(renderInlineToken(token));
  }
  return nodes;
}

/** @param {string} textBlock @returns {Node[]} */
function buildTextNodes(textBlock) {
  const lines = textBlock.split("\n");
  /** @type {Node[]} */
  const nodes = [];
  /** @type {HTMLUListElement | null} */
  let activeList = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      activeList = null;
      continue;
    }

    if (trimmed.startsWith("- ")) {
      if (!activeList) {
        activeList = document.createElement("ul");
        nodes.push(activeList);
      }
      const li = document.createElement("li");
      li.append(...buildInlineNodes(trimmed.slice(2)));
      activeList.append(li);
      continue;
    }

    activeList = null;
    const p = document.createElement("p");
    p.append(...buildInlineNodes(trimmed));
    nodes.push(p);
  }
  return nodes;
}

/**
 * Merender satu blok rumus KaTeX dengan dukungan gulir horizontal pada layar kecil.
 * @param {string} tex
 * @returns {HTMLElement}
 */
export function createDisplayMathBlock(tex) {
  const wrap = el("div", {
    data: { ui: "math-display" },
    attrs: { role: "math", "aria-roledescription": "rumus matematika", tabindex: "0" },
  });
  const inner = el("div", { data: { ui: "math-display-inner" } });
  renderKatexNode(inner, tex, true);
  wrap.append(inner);
  return wrap;
}

/**
 * Merender teks campuran Markdown ringan (**bold**, *italic*, daftar) + KaTeX ($...$, $$...$$).
 * @param {HTMLElement} target
 * @param {string} content
 */
export function renderRichMath(target, content) {
  if (!content) {
    target.replaceChildren();
    return;
  }
  /** @type {Node[]} */
  const out = [];
  for (const part of content.split(BLOCK_MATH_RE)) {
    if (!part) continue;
    if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
      out.push(createDisplayMathBlock(part.slice(2, -2).trim()));
    } else {
      out.push(...buildTextNodes(part));
    }
  }
  target.replaceChildren(...out);
}

/**
 * Merender teks inline (tanpa membungkus tag <p>) dengan dukungan KaTeX $...$.
 * @param {HTMLElement} target
 * @param {string} content
 */
export function renderInlineMath(target, content) {
  if (!content) {
    target.replaceChildren();
    return;
  }
  target.replaceChildren(...buildInlineNodes(content));
}

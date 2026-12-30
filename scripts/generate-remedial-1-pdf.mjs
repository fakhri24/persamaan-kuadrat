#!/usr/bin/env node
/**
 * Generator PDF Remedial 1 — UH 4 Persamaan Kuadrat (10 Soal Wajib dari Paket 2).
 *
 * Menghasilkan 2 dokumen A4:
 * 1. Naskah Soal Siswa (tepat 2 halaman A4, 50:50 soal kiri + ruang pengerjaan polos kanan, tanpa tag clue)
 *    -> public/downloads/remedial-1-uh4-persamaan-kuadrat-soal.pdf
 * 2. Kunci Jawaban & Pembahasan Guru (50:50 soal kiri + kunci disorot + pembahasan sejajar "=" kanan)
 *    -> teacher-only/remedial-1-uh4-persamaan-kuadrat-pembahasan.pdf
 *
 * Jalankan: pnpm pdf:remedial-1
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import katex from 'katex';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const KATEX_DIST = path.join(ROOT, 'node_modules', 'katex', 'dist');
const SOAL_OUTPUT = path.join(
  ROOT,
  'public',
  'downloads',
  'remedial-1-uh4-persamaan-kuadrat-soal.pdf'
);
const PEMBAHASAN_OUTPUT = path.join(
  ROOT,
  'teacher-only',
  'remedial-1-uh4-persamaan-kuadrat-pembahasan.pdf'
);
const PREVIEW_DIR = path.join(ROOT, 'audit-results', 'remedial-1-pdf');

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const renderMath = (tex, displayMode = false) =>
  katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: 'ignore',
  });

const measureCleanMathLen = (raw) =>
  String(raw)
    .replaceAll('$', '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\(dfrac|frac|sqrt|left|right|cdot|times|pm|mp|le|ge|neq|quad)\b/g, ' ')
    .replace(/[{}^_\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim().length;

const renderRichInline = (text) => {
  const mathTokens = [];
  const tokenized = String(text).replace(/\$([^$\n]+?)\$/g, (_, tex) => {
    const idx = mathTokens.length;
    mathTokens.push(tex);
    return `@@MATH_${idx}@@`;
  });

  const escaped = escapeHtml(tokenized).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  return escaped.replace(/(\(?)@@MATH_(\d+)@@([.,!?:;)]?)/g, (_m, openP, idxStr, punct) => {
    const tex = mathTokens[Number(idxStr)] ?? '';
    const htmlToken = `${openP}${renderMath(tex, false)}${punct}`;
    if (measureCleanMathLen(tex) <= 28) {
      return `<span class="nw">${htmlToken}</span>`;
    }
    return htmlToken;
  });
};

const renderExplanation = (raw) => {
  const cleaned = String(raw)
    .replace(/\n?Jawaban yang benar adalah [A-E]\.\s*$/i, '')
    .trim();

  const dispTokens = [];
  const tokenized = cleaned.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
    const idx = dispTokens.length;
    dispTokens.push(tex.trim());
    return `\n@@DISP_${idx}@@\n`;
  });

  const blocks = [];
  for (const rawLine of tokenized.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    const match = /^@@DISP_(\d+)@@$/.exec(trimmed);
    if (match) {
      const tex = dispTokens[Number(match[1])] ?? '';
      blocks.push(`<div class="sol-math">${renderMath(tex, true)}</div>`);
    } else {
      blocks.push(`<p class="sol-line">${renderRichInline(trimmed)}</p>`);
    }
  }
  return blocks.join('');
};

const PDF_CUSTOM_REMEDIAL_1 = {
  7: {
    stim: 'Drone medis otonom melintasi zona pantau. Waktu tempuh $t$ (detik) saat drone melintasi batas ketinggian memenuhi persamaan berikut, dengan $m$ parameter daya dorong ($m > 0$). Drone memasuki dan meninggalkan zona pada waktu $t_1 = p$ dan $t_2 = q$ dengan selisih $p - q = 4$ detik.',
    formula: 't^2 - mt + 12 = 0',
    ask: 'Tentukan nilai parameter daya dorong $m$ ($m > 0$) yang memenuhi persamaan tersebut!',
  },
  10: {
    stim: 'Teknisi menyandarkan tangga darurat sepanjang $15$ m pada dinding vertikal. Ketinggian ujung atas tangga di dinding ($t$) disyaratkan $3$ m lebih tinggi daripada jarak horizontal kaki tangga ke dasar dinding ($x$).',
    formula: null,
    ask: 'Berdasarkan spesifikasi dan skema di atas, hitunglah tinggi tembok ($t$) yang dicapai ujung tangga!',
    diagram: 'tangga',
  },
};

const ROW_MIN_HEIGHT_MM = {
  // Halaman 1 (No. 1 - 5)
  1: 38,
  2: 49,
  3: 41,
  4: 49,
  5: 43,
  // Halaman 2 (No. 6 - 10)
  6: 34,
  7: 54,
  8: 34,
  9: 43,
  10: 66,
};

const ladderSvg = (item, widthMm = 58, heightMm = 34) => {
  const { panjangTangga = '15 m', tinggiLabel = 't', jarakLabel = 'x' } = item.diagramConfig || {};
  const rungs = Array.from({ length: 7 }, (_, index) => {
    const t = (index + 1) / 8;
    const x = 64 + t * 141;
    const y = 16 + t * 108;
    return `<line x1="${(x - 4).toFixed(1)}" y1="${(y + 3).toFixed(1)}" x2="${(x + 4).toFixed(1)}" y2="${(y - 3).toFixed(1)}" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>`;
  }).join('');

  const floorHatch = Array.from({ length: 12 }, (_, index) => {
    const x = 58 + index * 15;
    return `<line x1="${x}" y1="124" x2="${x - 9}" y2="133" stroke="#cbd5e1" stroke-width="1"/>`;
  }).join('');

  return `<div class="diagram">
    <svg viewBox="0 0 240 142" width="${widthMm}mm" height="${heightMm}mm" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Skema tangga pada dinding">
      <defs>
        <pattern id="brick-rem1" width="18" height="10" patternUnits="userSpaceOnUse">
          <rect width="18" height="10" fill="#f8fafc"/>
          <path d="M0 0H18M0 5H18M9 0V5M0 5V10M18 5V10" stroke="#cbd5e1" stroke-width="0.7" fill="none"/>
        </pattern>
      </defs>
      ${floorHatch}
      <rect x="56" y="12" width="16" height="112" fill="url(#brick-rem1)" stroke="#94a3b8" stroke-width="1.2"/>
      <line x1="56" y1="124" x2="232" y2="124" stroke="#334155" stroke-width="2.2"/>
      <line x1="64" y1="16" x2="205" y2="124" stroke="#d97706" stroke-width="3.6" stroke-linecap="round"/>
      ${rungs}
      <path d="M64 112 L76 112 L76 124" fill="none" stroke="#64748b" stroke-width="1.3"/>
      <text x="64" y="8" text-anchor="middle" font-family="Arial, sans-serif" font-size="6.4" font-weight="700" letter-spacing="0.6" fill="#64748b">TEMBOK</text>
      <line x1="44" y1="20" x2="44" y2="120" stroke="#64748b" stroke-width="1"/>
      <path d="M44 20 l-3 5 h6 z" fill="#64748b"/>
      <path d="M44 120 l-3 -5 h6 z" fill="#64748b"/>
      <rect x="31" y="64" width="16" height="11" rx="2" fill="#fff"/>
      <text x="39" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.8" font-weight="700" fill="#334155">${escapeHtml(tinggiLabel)}</text>
      <text x="132" y="137" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.4" font-weight="700" fill="#334155">Jarak = ${escapeHtml(jarakLabel)}</text>
      <rect x="136" y="46" width="52" height="14" rx="3" fill="#fffbeb" stroke="#f59e0b" stroke-width="1"/>
      <text x="162" y="55.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.2" font-weight="700" fill="#92400e">${escapeHtml(panjangTangga)}</text>
    </svg>
  </div>`;
};

const katexCss = () => {
  let css = fs.readFileSync(path.join(KATEX_DIST, 'katex.min.css'), 'utf8');
  css = css.replace(/url\((?:"|')?fonts\/([^"')]+)(?:"|')?\)/g, (_, file) => {
    const extension = path.extname(file).slice(1);
    const mime =
      extension === 'woff2' ? 'font/woff2' : extension === 'woff' ? 'font/woff' : 'font/ttf';
    const base64 = fs.readFileSync(path.join(KATEX_DIST, 'fonts', file)).toString('base64');
    return `url(data:${mime};base64,${base64})`;
  });
  return css;
};

const compileMandatoryData = async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rem1-data-'));
  try {
    const tscBin = path.join(ROOT, 'node_modules', '.bin', 'tsc');
    execFileSync(
      tscBin,
      [
        'src/data/uhExerciseData.ts',
        '--outDir',
        tmpDir,
        '--module',
        'esnext',
        '--target',
        'es2020',
        '--skipLibCheck',
        '--moduleResolution',
        'node',
      ],
      { cwd: ROOT, stdio: 'inherit' }
    );
    const modulePath = path.join(tmpDir, 'uhExerciseData.js');
    const mod = await import(pathToFileURL(modulePath).href);
    const rawList = mod.uhPaket2QuestionsData;
    if (!Array.isArray(rawList)) {
      throw new Error('uhPaket2QuestionsData tidak ditemukan atau bukan array.');
    }
    const ordered = [...rawList]
      .filter((item) => !item.isOptional)
      .sort((a, b) => a.number - b.number);

    if (ordered.length !== 10) {
      throw new Error(`Remedial 1 harus berisi tepat 10 soal wajib, ditemukan ${ordered.length}.`);
    }
    for (const item of ordered) {
      if (item.type !== 'choice' || !Array.isArray(item.options) || item.options.length !== 5) {
        throw new Error(`Soal No. ${item.number} harus bertipe PG dengan tepat 5 opsi (A-E).`);
      }
      if (!item.correctAnswer || !item.explanation) {
        throw new Error(`Soal No. ${item.number} harus memiliki correctAnswer dan explanation.`);
      }
    }
    return ordered;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
};

const buildQuestionContent = (item, { showTag = false, highlightKey = false, svgSize } = {}) => {
  const custom = PDF_CUSTOM_REMEDIAL_1[item.number] || {};
  const rawStem = custom.stem || (custom.stim ? '' : item.question);
  const stim = custom.stim ? `<div class="stim">${renderRichInline(custom.stim)}</div>` : '';
  const formulaTex = custom.formula !== undefined ? custom.formula : item.mathPrompt;
  const formula = formulaTex ? `<div class="formula">${renderMath(formulaTex, true)}</div>` : '';
  const ask = custom.ask ? `<div class="ask">${renderRichInline(custom.ask)}</div>` : '';
  const diagram =
    custom.diagram === 'tangga'
      ? ladderSvg(item, svgSize?.widthMm ?? 58, svgSize?.heightMm ?? 34)
      : '';

  const tagHtml = showTag ? `<span class="tag-guru">${escapeHtml(item.categoryTag)}</span>` : '';

  const maxOptLen = Math.max(
    ...item.options.map((option) => measureCleanMathLen(option.math || option.text || ''))
  );
  const hasTallOpt = item.options.some((option) =>
    /\\(dfrac|frac|sqrt|begin\{cases\})/.test(option.math || option.text || '')
  );
  const optGridCls = !hasTallOpt && maxOptLen <= 12 ? 'options options-3' : 'options';

  const optionsHtml = `<div class="${optGridCls}">${item.options
    .map((option) => {
      const isKey = highlightKey && option.key.toUpperCase() === item.correctAnswer.toUpperCase();
      const optCls = isKey ? 'opt opt-is-key' : 'opt';
      const circleOrLetter = highlightKey
        ? `<span class="opt-circle${isKey ? ' is-key' : ''}">${escapeHtml(option.key)}</span>`
        : `<b>${escapeHtml(option.key)}.</b>`;
      const body = option.math ? renderMath(option.math, false) : renderRichInline(option.text);
      return `<div class="${optCls}">${circleOrLetter}<span class="opt-text">${body}</span></div>`;
    })
    .join('')}</div>`;

  return `<div class="q">
    <div class="q-head">
      <div class="q-head-left">
        <span class="num">${item.number}</span>
        ${tagHtml}
      </div>
      <span class="badge-wajib">${item.points} POIN</span>
    </div>
    ${rawStem ? `<div class="q-text">${renderRichInline(rawStem)}</div>` : ''}
    ${stim}
    ${diagram}
    ${formula}
    ${ask}
    ${optionsHtml}
  </div>`;
};

const buildSoalHtml = (ordered, embeddedKatexCss) => {
  const pages = [ordered.slice(0, 5), ordered.slice(5, 10)];
  const totalPages = pages.length;

  const buildRow = (item) => {
    const minHeight = ROW_MIN_HEIGHT_MM[item.number] || 40;
    return `<div class="row" style="min-height: ${minHeight}mm;">
      <div class="q-box">${buildQuestionContent(item, {
        showTag: false,
        highlightKey: false,
        svgSize: { widthMm: 48, heightMm: 28.4 },
      })}</div>
      <div class="work-box"></div>
    </div>`;
  };

  const pageHtml = (items, pageIndex) => `
    <div class="page page-${pageIndex + 1}">
      ${
        pageIndex === 0
          ? `<div class="masthead">
              <div class="masthead-left">
                <div>
                  <div class="kicker">Remedial Ulangan Harian 4 • Matematika Umum Kelas X</div>
                  <h1>REMEDIAL 1 — PERSAMAAN KUADRAT</h1>
                  <div class="sub">10 Soal Wajib (100 Poin • KKM 75) • Pilih satu jawaban yang paling tepat dan tuliskan cara di kolom kanan</div>
                </div>
                <div class="identity">
                  <div class="id-field"><span>Nama Siswa</span><span class="fill"></span></div>
                  <div class="id-field"><span>Kelas</span><span class="fill short"></span></div>
                </div>
              </div>
              <div class="score-box">
                <div class="score-head">Nilai Akhir</div>
                <div class="score-body">/ 100</div>
              </div>
            </div>`
          : `<div class="slim-head">
              <span>Remedial 1 UH 4 — Persamaan Kuadrat</span>
              <span>Halaman ${pageIndex + 1} dari ${totalPages}</span>
            </div>`
      }
      <div class="rows">${items.map(buildRow).join('')}</div>
      <div class="footer">
        <span>Remedial 1 UH 4 • Persamaan Kuadrat (Kolom kanan untuk langkah pengerjaan sistematis)</span>
        <span>Halaman ${pageIndex + 1} dari ${totalPages}</span>
      </div>
    </div>`;

  const css = `
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #fff; color: #0f172a; }
    body {
      font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .nw { white-space: nowrap; }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 9mm 9mm 8mm;
      display: flex;
      flex-direction: column;
      position: relative;
      page-break-after: always;
      overflow: hidden;
    }
    .page:last-child { page-break-after: auto; }
    .masthead {
      border-top: 2.4mm solid #4338ca;
      padding-top: 2.8mm;
      display: flex;
      justify-content: space-between;
      align-items: stretch;
      gap: 5mm;
    }
    .masthead-left {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .score-box {
      width: 25mm;
      border: .35mm solid #4338ca;
      border-radius: 1.6mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #fff;
      flex-shrink: 0;
    }
    .score-head {
      background: #4338ca;
      color: #fff;
      font-size: 6.2pt;
      font-weight: 800;
      letter-spacing: .1em;
      text-transform: uppercase;
      text-align: center;
      padding: 1.1mm 1mm;
    }
    .score-body {
      flex: 1;
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      padding: 1mm 1.8mm;
      font-size: 6.8pt;
      font-weight: 700;
      color: #94a3b8;
    }
    .kicker {
      font-size: 6.8pt;
      letter-spacing: .13em;
      text-transform: uppercase;
      color: #4338ca;
      font-weight: 700;
    }
    h1 { margin: 1mm 0 0; font-size: 14.5pt; letter-spacing: -.01em; line-height: 1.1; }
    .sub { margin-top: .8mm; font-size: 7.7pt; color: #64748b; }
    .identity { display: flex; align-items: flex-end; gap: 10mm; margin-top: 2.8mm; font-size: 8.5pt; }
    .id-field { display: flex; align-items: flex-end; gap: 2mm; }
    .fill { display: inline-block; width: 62mm; height: 3.8mm; border-bottom: .3mm solid #0f172a; }
    .fill.short { width: 26mm; }
    .slim-head {
      display: flex;
      justify-content: space-between;
      padding-bottom: 1.8mm;
      border-bottom: .25mm solid #cbd5e1;
      font-size: 7.2pt;
      letter-spacing: .08em;
      text-transform: uppercase;
      color: #64748b;
      font-weight: 700;
    }
    .rows { flex: 1; display: flex; flex-direction: column; gap: 2.2mm; margin-top: 2.4mm; }
    .row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.3mm;
    }
    .q-box, .work-box { border: .25mm solid #cbd5e1; border-radius: 1.2mm; }
    .q-box { border-left: .9mm solid #4338ca; padding: 2mm 2.5mm; }
    .work-box { background: #fff; }
    .q { break-inside: avoid; }
    .q-head { display: flex; align-items: center; justify-content: space-between; gap: 2mm; margin-bottom: .9mm; }
    .q-head-left { display: flex; align-items: center; gap: 2mm; }
    .num {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;
      width: 5.2mm;
      height: 5.2mm;
      border-radius: 50%;
      background: #4338ca;
      color: #fff;
      font-size: 8pt;
      font-weight: 700;
    }
    .badge-wajib {
      font-size: 6.2pt;
      font-weight: 700;
      letter-spacing: .06em;
      text-transform: uppercase;
      color: #64748b;
    }
    .q-text { font-size: 8.5pt; line-height: 1.32; color: #0f172a; }
    .stim {
      margin: .5mm 0 .8mm;
      padding: 1.5mm 2.1mm;
      border-left: .7mm solid #6366f1;
      background: #f8fafc;
      font-size: 8pt;
      line-height: 1.32;
      color: #334155;
    }
    .formula { margin: .5mm 0; text-align: center; }
    .formula .katex-display { margin: .3em 0; }
    .formula .katex { font-size: 1.02em; }
    .diagram { margin: .4mm 0 .5mm; text-align: center; }
    .diagram svg { display: block; margin: 0 auto; }
    .q-text .katex, .stim .katex, .opt .katex { font-size: 1.03em; }
    .ask { margin-top: .4mm; font-size: 8.3pt; font-weight: 600; color: #0f172a; }
    .options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: .75mm 2.4mm;
      margin-top: .8mm;
    }
    .options-3 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: .75mm 1.8mm;
    }
    .opt { display: flex; align-items: baseline; gap: 1.2mm; font-size: 8.2pt; line-height: 1.28; }
    .opt b { flex: none; color: #4338ca; font-size: 7.7pt; }
    .footer {
      position: absolute;
      left: 9mm;
      right: 9mm;
      bottom: 4mm;
      display: flex;
      justify-content: space-between;
      padding-top: 1mm;
      border-top: .2mm solid #e2e8f0;
      font-size: 6.2pt;
      color: #94a3b8;
    }
    .katex-display { margin: .35em 0; }
  `;

  return `<!doctype html>
  <html lang="id">
    <head>
      <meta charset="utf-8" />
      <title>Remedial 1 UH 4 — Soal Persamaan Kuadrat</title>
      <style>${embeddedKatexCss}</style>
      <style>${css}</style>
    </head>
    <body>${pages.map(pageHtml).join('')}</body>
  </html>`;
};

const buildPembahasanHtml = (ordered, embeddedKatexCss) => {
  const quickKeyHtml = ordered
    .map(
      (item) => `<div class="qk-item">
        <span class="qk-num">No.${item.number}</span>
        <span class="qk-val">${escapeHtml(item.correctAnswer)}</span>
      </div>`
    )
    .join('');

  const buildSolRow = (item) => {
    const breakCls = item.number === 5 || item.number === 8 ? ' sol-page-break' : '';
    return `<article class="sol-row${breakCls}">
    <div class="q-box">${buildQuestionContent(item, {
      showTag: true,
      highlightKey: true,
      svgSize: { widthMm: 52, heightMm: 30.5 },
    })}</div>
    <div class="sol-box">
      <div class="sol-head">
        <span class="sol-key">KUNCI: ${escapeHtml(item.correctAnswer)}</span>
        <span class="sol-label">PEMBAHASAN</span>
      </div>
      <div class="sol-body">${renderExplanation(item.explanation)}</div>
    </div>
  </article>`;
  };

  const css = `
    @page { size: A4 portrait; margin: 7mm 8.5mm 8.5mm 8.5mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #fff; color: #0f172a; }
    body {
      font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .nw { white-space: nowrap; }
    .masthead {
      border-top: 2mm solid #4338ca;
      padding-top: 2mm;
      margin-bottom: 2mm;
    }
    .kicker {
      font-size: 6.5pt;
      letter-spacing: .12em;
      text-transform: uppercase;
      color: #4338ca;
      font-weight: 700;
    }
    h1 { margin: .8mm 0 0; font-size: 13.2pt; letter-spacing: -.01em; line-height: 1.12; }
    .sub { margin-top: .6mm; font-size: 7.4pt; color: #475569; }
    .quick-key {
      display: grid;
      grid-template-columns: repeat(10, 1fr);
      gap: 1.4mm;
      margin: 0 0 2.5mm;
      padding: 1.4mm 1.8mm;
      background: #f8fafc;
      border: .25mm solid #cbd5e1;
      border-radius: 1.2mm;
    }
    .qk-item {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1mm;
      padding: .6mm .8mm;
      background: #fff;
      border: .2mm solid #cbd5e1;
      border-radius: .8mm;
      font-size: 7.3pt;
    }
    .qk-num { color: #64748b; font-weight: 600; }
    .qk-val {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 4.2mm;
      height: 4.2mm;
      border-radius: .7mm;
      background: #312e81;
      color: #fff;
      font-weight: 800;
      font-size: 7.2pt;
    }
    .sol-rows { display: block; }
    .sol-row {
      display: grid;
      grid-template-columns: 0.94fr 1.06fr;
      gap: 2.3mm;
      margin-bottom: 2.2mm;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sol-page-break {
      break-before: page;
      page-break-before: always;
    }
    .q-box, .sol-box {
      border: .25mm solid #cbd5e1;
      border-radius: 1.2mm;
      min-width: 0;
    }
    .q-box {
      border-left: .9mm solid #4338ca;
      padding: 1.8mm 2.2mm;
    }
    .sol-box {
      border-top: .7mm solid #4338ca;
      padding: 1.8mm 2.3mm;
      background: #fff;
    }
    .q-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5mm;
      margin-bottom: .8mm;
    }
    .q-head-left {
      display: flex;
      align-items: center;
      gap: 1.5mm;
      min-width: 0;
    }
    .num {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;
      width: 4.8mm;
      height: 4.8mm;
      border-radius: 50%;
      background: #4338ca;
      color: #fff;
      font-size: 7.5pt;
      font-weight: 700;
    }
    .tag-guru {
      font-size: 6.2pt;
      font-weight: 700;
      color: #3730a3;
      background: #eef2ff;
      border: .2mm solid #c7d2fe;
      padding: .35mm 1.3mm;
      border-radius: .8mm;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .badge-wajib {
      font-size: 5.9pt;
      font-weight: 700;
      letter-spacing: .05em;
      text-transform: uppercase;
      color: #64748b;
      flex: none;
    }
    .q-text { font-size: 7.9pt; line-height: 1.28; color: #0f172a; }
    .stim {
      margin: .45mm 0 .65mm;
      padding: 1.3mm 1.8mm;
      border-left: .65mm solid #6366f1;
      background: #f8fafc;
      font-size: 7.5pt;
      line-height: 1.28;
      color: #334155;
    }
    .formula { margin: .5mm 0; text-align: center; }
    .formula .katex-display { margin: .25em 0; }
    .formula .katex { font-size: 0.96em; }
    .diagram { margin: .6mm 0 .7mm; text-align: center; }
    .diagram svg { display: block; margin: 0 auto; }
    .q-text .katex, .stim .katex, .opt .katex { font-size: 0.98em; }
    .ask { margin-top: .4mm; font-size: 7.8pt; font-weight: 600; color: #0f172a; }
    .options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: .65mm 1.8mm;
      margin-top: .75mm;
    }
    .options-3 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: .65mm 1.3mm;
    }
    .opt {
      display: flex;
      align-items: center;
      gap: 1.2mm;
      font-size: 7.6pt;
      line-height: 1.25;
      padding: .35mm .8mm;
      border-radius: .8mm;
    }
    .opt-is-key {
      background: #eef2ff;
      border: .25mm solid #818cf8;
      color: #1e1b4b;
      font-weight: 700;
    }
    .opt-circle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      width: 3.7mm;
      height: 3.7mm;
      border-radius: 50%;
      border: .25mm solid #94a3b8;
      font-size: 6.6pt;
      font-weight: 700;
      color: #334155;
    }
    .opt-circle.is-key {
      background: #312e81;
      border-color: #312e81;
      color: #fff;
    }
    .opt-text { min-width: 0; }
    .sol-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: .2mm solid #e2e8f0;
      padding-bottom: .9mm;
      margin-bottom: 1.1mm;
    }
    .sol-key {
      display: inline-block;
      background: #312e81;
      color: #fff;
      font-size: 6.7pt;
      font-weight: 800;
      letter-spacing: .06em;
      padding: .45mm 1.6mm;
      border-radius: .8mm;
    }
    .sol-label {
      font-size: 6.2pt;
      font-weight: 700;
      letter-spacing: .09em;
      color: #64748b;
    }
    .sol-body {
      font-size: 7.3pt;
      line-height: 1.25;
      color: #0f172a;
      overflow-wrap: anywhere;
    }
    .sol-line { margin: 0 0 .7mm; }
    .sol-line:last-child { margin-bottom: 0; }
    .sol-body .katex { font-size: 0.92em; }
    .sol-math { margin: .9mm 0; }
    .sol-math .katex-display {
      margin: 0;
      text-align: left;
      font-size: 0.85em;
    }
    .sol-math .katex-display > .katex {
      text-align: left;
    }
  `;

  return `<!doctype html>
  <html lang="id">
    <head>
      <meta charset="utf-8" />
      <title>Kunci & Pembahasan — Remedial 1 Persamaan Kuadrat</title>
      <style>${embeddedKatexCss}</style>
      <style>${css}</style>
    </head>
    <body>
      <div class="masthead">
        <div class="kicker">Kunci Jawaban & Pembahasan Guru • Matematika Umum Kelas X</div>
        <h1>KUNCI & PEMBAHASAN — REMEDIAL 1 PERSAMAAN KUADRAT</h1>
        <div class="sub">10 Soal Wajib (100 Poin • KKM 75) • Sumber: UH Paket 2 (No. 1–10)</div>
      </div>
      <div class="quick-key">${quickKeyHtml}</div>
      <div class="sol-rows">${ordered.map(buildSolRow).join('')}</div>
    </body>
  </html>`;
};

const launchBrowser = async () => {
  try {
    return await chromium.launch();
  } catch (err) {
    const systemChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    if (fs.existsSync(systemChrome)) {
      return await chromium.launch({ executablePath: systemChrome, headless: true });
    }
    throw err;
  }
};

const cleanOldPreviews = () => {
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
  for (const name of fs.readdirSync(PREVIEW_DIR)) {
    if (name.endsWith('.png') || name.endsWith('.html')) {
      fs.rmSync(path.join(PREVIEW_DIR, name), { force: true });
    }
  }
};

const renderDocument = async (browser, { name, html, outputPdf, previewPrefix, checkMode }) => {
  const htmlPath = path.join(PREVIEW_DIR, `${name}.html`);
  fs.mkdirSync(path.dirname(outputPdf), { recursive: true });
  fs.writeFileSync(htmlPath, html);

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });

  const katexErrors = await page.evaluate(() => document.querySelectorAll('.katex-error').length);
  console.log(`[${name}] KaTeX errors:`, katexErrors);
  if (katexErrors > 0) {
    throw new Error(`[${name}] Ditemukan ${katexErrors} error KaTeX!`);
  }

  if (checkMode === 'soal') {
    const metrics = await page.evaluate(() =>
      [...document.querySelectorAll('.page')].map((pageEl, idx) => {
        const rows = [...pageEl.querySelectorAll('.row')];
        const footer = pageEl.querySelector('.footer')?.getBoundingClientRect();
        const lastRow = rows.at(-1)?.getBoundingClientRect();
        const boxOverflows = [...pageEl.querySelectorAll('.q-box')]
          .map((box, bIdx) => ({
            box: bIdx + 1,
            diff: Math.round(box.scrollWidth - box.clientWidth),
          }))
          .filter((x) => x.diff > 1);
        return {
          page: idx + 1,
          rows: rows.length,
          pageHeight: pageEl.clientHeight,
          scrollHeight: pageEl.scrollHeight,
          rowOverflow: lastRow && footer ? Math.round(lastRow.bottom - footer.top) : null,
          boxOverflows,
        };
      })
    );
    console.log(`[${name}] Metrics:`, JSON.stringify(metrics, null, 2));
    if (metrics.some((m) => m.rowOverflow > 0 || m.boxOverflows.length > 0)) {
      console.warn(`[${name}] WARNING: Ada overflow pada layout soal!`);
    }
  } else {
    const overflowBoxes = await page.evaluate(() => {
      const bad = [];
      document.querySelectorAll('.sol-row').forEach((row, idx) => {
        const qBox = row.querySelector('.q-box');
        const solBox = row.querySelector('.sol-box');
        if (qBox && qBox.scrollWidth > qBox.clientWidth + 1) {
          bad.push({ no: idx + 1, box: 'q-box', diff: Math.round(qBox.scrollWidth - qBox.clientWidth) });
        }
        if (solBox && solBox.scrollWidth > solBox.clientWidth + 1) {
          bad.push({ no: idx + 1, box: 'sol-box', diff: Math.round(solBox.scrollWidth - solBox.clientWidth) });
        }
      });
      return bad;
    });
    console.log(`[${name}] Horizontal overflows:`, JSON.stringify(overflowBoxes));
  }

  await page.pdf({
    path: outputPdf,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
  });
  await page.close();

  execFileSync('pdfinfo', [outputPdf], { stdio: 'inherit' });
  execFileSync('pdftoppm', ['-png', '-r', '140', outputPdf, path.join(PREVIEW_DIR, previewPrefix)], {
    stdio: 'inherit',
  });
  console.log(`✅ PDF written: ${outputPdf}`);
};

const main = async () => {
  const ordered = await compileMandatoryData();
  const embeddedKatexCss = katexCss();
  cleanOldPreviews();

  const soalHtml = buildSoalHtml(ordered, embeddedKatexCss);
  const pembahasanHtml = buildPembahasanHtml(ordered, embeddedKatexCss);

  const browser = await launchBrowser();
  try {
    await renderDocument(browser, {
      name: 'remedial-1-soal',
      html: soalHtml,
      outputPdf: SOAL_OUTPUT,
      previewPrefix: 'soal-page',
      checkMode: 'soal',
    });
    await renderDocument(browser, {
      name: 'remedial-1-pembahasan',
      html: pembahasanHtml,
      outputPdf: PEMBAHASAN_OUTPUT,
      previewPrefix: 'pembahasan-page',
      checkMode: 'pembahasan',
    });
  } finally {
    await browser.close();
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

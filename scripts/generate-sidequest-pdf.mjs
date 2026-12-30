#!/usr/bin/env node
/**
 * Generator PDF Soal Side-Quest (Clue Soal 11 & 12 Opsional/Bonus).
 *
 * - Format: Tepat 1 halaman A4 (210mm x 297mm).
 * - Layout: Grid 2 kolom sejajar (Kolom Kiri: Clue Soal 11, Kolom Kanan: Clue Soal 12).
 * - Matematika dirender dengan KaTeX (font di-embed sebagai base64 data URI).
 * - Menggunakan Playwright Chromium untuk rendering PDF resolusi tinggi.
 *
 * Jalankan: npm run pdf:sidequest
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import katex from 'katex';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const KATEX_DIST = path.join(ROOT, 'node_modules', 'katex', 'dist');
const OUTPUT = path.join(ROOT, 'public', 'downloads', 'sidequest-soal-11-12.pdf');
const PREVIEW_DIR = path.join(ROOT, 'audit-results', 'sidequest-pdf');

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

const richText = (text) => {
  const segments = [];
  const pattern = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) segments.push(escapeHtml(text.slice(lastIndex, match.index)));
    if (match[1] !== undefined) segments.push(renderMath(match[1], true));
    else if (match[2] !== undefined) segments.push(renderMath(match[2], false));
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) segments.push(escapeHtml(text.slice(lastIndex)));
  return segments.join('');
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

const css = `
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: #0f172a; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 8mm 9mm 7mm;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
  }

  /* Header / Masthead */
  .masthead {
    border-top: 3.2mm solid #d97706;
    padding-top: 2.5mm;
    margin-bottom: 3.5mm;
  }
  .top-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .title-group {
    flex: 1;
  }
  .kicker {
    font-size: 7pt;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: #b45309;
    font-weight: 800;
  }
  h1 {
    margin: 0.8mm 0 0;
    font-size: 13.5pt;
    letter-spacing: -.02em;
    line-height: 1.15;
    color: #1e293b;
    font-weight: 900;
  }
  .sub {
    margin-top: 0.8mm;
    font-size: 7.6pt;
    color: #64748b;
    line-height: 1.25;
  }
  .identity-box {
    display: flex;
    gap: 5mm;
    align-items: flex-end;
    font-size: 7.8pt;
    background: #f8fafc;
    border: .25mm solid #cbd5e1;
    border-radius: 1.5mm;
    padding: 1.8mm 3mm;
  }
  .id-field {
    display: flex;
    align-items: flex-end;
    gap: 1.5mm;
  }
  .id-label {
    font-weight: 700;
    color: #475569;
    font-size: 7.2pt;
    text-transform: uppercase;
  }
  .fill {
    display: inline-block;
    width: 38mm;
    height: 3.5mm;
    border-bottom: .35mm solid #0f172a;
  }
  .fill.short { width: 18mm; }

  /* 2-Column Grid Layout */
  .grid-container {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3.5mm;
  }

  /* Column Quest Cards */
  .quest-col {
    display: flex;
    flex-direction: column;
    border: .3mm solid #cbd5e1;
    border-radius: 2.2mm;
    background: #ffffff;
    overflow: hidden;
  }
  .quest-col.quest-11 {
    border-top: 1.8mm solid #d97706;
  }
  .quest-col.quest-12 {
    border-top: 1.8mm solid #4f46e5;
  }

  /* Header of each quest */
  .col-head {
    padding: 2.2mm 3mm;
    border-bottom: .25mm solid #e2e8f0;
  }
  .quest-11 .col-head { background: #fffbeb; }
  .quest-12 .col-head { background: #eef2ff; }

  .badge-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1mm;
  }
  .quest-badge {
    font-size: 6.8pt;
    font-weight: 800;
    letter-spacing: .08em;
    text-transform: uppercase;
    padding: 0.6mm 2mm;
    border-radius: 1mm;
  }
  .quest-11 .quest-badge { background: #d97706; color: #fff; }
  .quest-12 .quest-badge { background: #4f46e5; color: #fff; }

  .bonus-badge {
    font-size: 6.6pt;
    font-weight: 800;
    color: #b45309;
    background: #fef3c7;
    padding: 0.5mm 1.8mm;
    border-radius: 0.8mm;
    border: .2mm solid #fde68a;
  }
  .quest-12 .bonus-badge {
    color: #3730a3;
    background: #e0e7ff;
    border-color: #c7d2fe;
  }

  .target-title {
    font-size: 8.4pt;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.25;
  }
  .target-prompt {
    font-size: 8pt;
    color: #334155;
    margin-top: 0.8mm;
    line-height: 1.3;
  }
  .target-prompt .katex-display { margin: 1mm 0; }

  /* Steps Body */
  .steps-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 2.2mm 2.8mm;
    gap: 2.2mm;
  }

  .step-card {
    border: .22mm solid #e2e8f0;
    border-radius: 1.6mm;
    padding: 2mm 2.4mm;
    background: #fafafa;
    display: flex;
    flex-direction: column;
  }
  .step-head {
    display: flex;
    align-items: center;
    gap: 1.8mm;
    margin-bottom: 1mm;
  }
  .step-pill {
    font-size: 6.2pt;
    font-weight: 800;
    color: #fff;
    padding: 0.4mm 1.6mm;
    border-radius: 0.8mm;
    letter-spacing: .04em;
    text-transform: uppercase;
  }
  .quest-11 .step-pill { background: #d97706; }
  .quest-12 .step-pill { background: #4f46e5; }

  .step-title {
    font-size: 7.6pt;
    font-weight: 800;
    color: #1e293b;
  }
  .step-desc {
    font-size: 7.25pt;
    line-height: 1.33;
    color: #334155;
  }
  .step-desc p { margin: 0.5mm 0; }
  .step-desc .katex-display { margin: 0.8mm 0; }

  .guide-tip {
    font-size: 6.8pt;
    color: #64748b;
    background: #f1f5f9;
    padding: 1.2mm 1.8mm;
    border-radius: 1mm;
    margin-top: 1mm;
    border-left: .6mm solid #94a3b8;
    line-height: 1.25;
  }

  .work-area {
    margin-top: 1.4mm;
    border: .2mm dashed #cbd5e1;
    border-radius: 1.2mm;
    background: #ffffff;
    min-height: 12.5mm;
    padding: 1.2mm 1.8mm;
    position: relative;
  }
  .work-watermark {
    position: absolute;
    top: 1mm;
    right: 1.5mm;
    font-size: 5.6pt;
    font-weight: 700;
    text-transform: uppercase;
    color: #cbd5e1;
    letter-spacing: .06em;
  }

  /* Option table for SNBT */
  .snbt-options {
    margin-top: 1.2mm;
    display: flex;
    flex-direction: column;
    gap: 0.6mm;
    font-size: 6.6pt;
    color: #334155;
    background: #f8fafc;
    padding: 1.4mm 1.8mm;
    border-radius: 1.2mm;
    border: .2mm solid #e2e8f0;
  }
  .snbt-opt-item {
    display: flex;
    gap: 1.2mm;
    line-height: 1.2;
  }
  .snbt-key {
    font-weight: 800;
    color: #4f46e5;
  }

  .final-box {
    margin-top: 1.4mm;
    padding: 1.6mm 2mm;
    border-radius: 1.2mm;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 7.2pt;
    font-weight: 700;
  }
  .quest-11 .final-box {
    background: #fef3c7;
    border: .25mm solid #f59e0b;
    color: #92400e;
  }
  .quest-12 .final-box {
    background: #e0e7ff;
    border: .25mm solid #6366f1;
    color: #3730a3;
  }
  .answer-line {
    display: inline-block;
    width: 28mm;
    border-bottom: .35mm solid currentColor;
    height: 3.5mm;
  }

  /* Footer */
  .footer {
    margin-top: 2.2mm;
    padding-top: 1.4mm;
    border-top: .25mm solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 6.6pt;
    color: #64748b;
  }
  .footer b { color: #0f172a; }
`;

async function main() {
  console.log('Generating Side-Quest PDF (Clue Soal 11 & 12 Opsional)...');

  const contentHtml = `
  <div class="page">
    <!-- Header -->
    <div class="masthead">
      <div class="top-row">
        <div class="title-group">
          <div class="kicker">Lembar Bimbingan Belajar • Matematika Fase E / Kelas X</div>
          <h1>MISI SIDE-QUEST: CLUE SOAL 11 & 12 (OPSIONAL)</h1>
          <div class="sub">
            Panduan bernalar bertahap (scaffolding) untuk menyelesaikan soal bonus HOTS Problem Solving SNBT.
          </div>
        </div>
        <div class="identity-box">
          <div class="id-field">
            <span class="id-label">Nama:</span>
            <span class="fill"></span>
          </div>
          <div class="id-field">
            <span class="id-label">Kelas:</span>
            <span class="fill short"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- 2-Column Content Grid -->
    <div class="grid-container">
      
      <!-- ========================================================
           KOLOM KIRI: SOAL 11 (PECAHAN RASIONAL KUADRAT)
           ======================================================== -->
      <div class="quest-col quest-11">
        <div class="col-head">
          <div class="badge-row">
            <span class="quest-badge">Misi 11 • Problem Solving SNBT</span>
            <span class="bonus-badge">Bonus +5 Poin</span>
          </div>
          <div class="target-title">Target: Persamaan Pecahan Rasional Kuadrat</div>
          <div class="target-prompt">
            Tentukan himpunan nilai $x$ bilangan riil yang memenuhi persamaan:
            ${renderMath('\\frac{4x + 1}{x - 3} = x + \\frac{11}{x - 3} \\quad (\\text{syarat } x \\neq 3)', true)}
          </div>
        </div>

        <div class="steps-body">
          <!-- Step 11.1 -->
          <div class="step-card">
            <div class="step-head">
              <span class="step-pill">Step 1</span>
              <span class="step-title">Kumpulkan Pecahan & Sederhanakan</span>
            </div>
            <div class="step-desc">
              Pindahkan suku pecahan $\\frac{11}{x-3}$ ke ruas kiri sehingga pecahan dapat dikurangkan langsung karena penyebutnya sudah sama:
              ${renderMath('\\frac{4x + 1}{x - 3} - \\frac{11}{x - 3} = x \\implies \\frac{(4x + 1) - 11}{x - 3} = x', false)}
            </div>
            <div class="guide-tip">
              💡 <b>Clue:</b> Hitung pembilangnya: $4x + 1 - 11 = 4x - 10$.
            </div>
            <div class="work-area" style="min-height: 11mm;">
              <span class="work-watermark">Ruang Hitung Step 1</span>
            </div>
          </div>

          <!-- Step 11.2 -->
          <div class="step-card">
            <div class="step-head">
              <span class="step-pill">Step 2</span>
              <span class="step-title">Konversi ke Persamaan Kuadrat Baku</span>
            </div>
            <div class="step-desc">
              Kalikan kedua ruas dengan $(x - 3)$ untuk melepas penyebut pecahan:
              ${renderMath('4x - 10 = x(x - 3) = x^2 - 3x', false)}
              Pindahkan semua suku ke ruas kanan sehingga terbentuk $ax^2 + bx + c = 0$:
            </div>
            <div class="guide-tip">
              💡 <b>Clue:</b> $x^2 - 3x - 4x + 10 = 0 \\implies x^2 - 7x + 10 = 0$.
            </div>
            <div class="work-area" style="min-height: 11mm;">
              <span class="work-watermark">Ruang Hitung Step 2</span>
            </div>
          </div>

          <!-- Step 11.3 -->
          <div class="step-card">
            <div class="step-head">
              <span class="step-pill">Step 3</span>
              <span class="step-title">Pemfaktoran & Cek Syarat Ekstraneus</span>
            </div>
            <div class="step-desc">
              Faktorkan $x^2 - 7x + 10 = 0$ menjadi $(x - p)(x - q) = 0$.
              Cari bilangan yang hasil kalinya $+10$ dan jumlahnya $-7$.
            </div>
            <div class="guide-tip">
              ⚠️ <b>Waspada:</b> Syarat awal $x \\neq 3$. Apakah ada akar yang membuat penyebut bernilai nol?
            </div>
            <div class="work-area" style="min-height: 11mm;">
              <span class="work-watermark">Ruang Faktorisasi</span>
            </div>
            <div class="final-box">
              <span>Himpunan Penyelesaian (HP):</span>
              <span class="answer-line"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           KOLOM KANAN: SOAL 12 (KECUKUPAN DATA SNBT)
           ======================================================== -->
      <div class="quest-col quest-12">
        <div class="col-head">
          <div class="badge-row">
            <span class="quest-badge">Misi 12 • Problem Solving SNBT</span>
            <span class="bonus-badge">Bonus +5 Poin</span>
          </div>
          <div class="target-title">Target: Uji Kecukupan Data (Data Sufficiency)</div>
          <div class="target-prompt">
            Diberikan persamaan kuadrat $x^2 + bx + c = 0$ berakar riil $r$ dan $s$.
            <b>Apakah $r + s > 0$?</b> Putuskan kecukupan informasi:
            ${renderMath('(1)\\; b < 0 \\qquad (2)\\; c > 0', true)}
          </div>
        </div>

        <div class="steps-body">
          <!-- Step 12.1 -->
          <div class="step-card">
            <div class="step-head">
              <span class="step-pill">Step 1</span>
              <span class="step-title">Terjemahkan Target dengan Vieta</span>
            </div>
            <div class="step-desc">
              Berdasarkan Teorema Vieta pada $x^2 + bx + c = 0$ ($a = 1$):
              ${renderMath('r + s = -\\frac{b}{a} = -b', false)}
              Maka pertanyaan target <b>"Apakah $r + s > 0$?"</b> setara dengan <b>"Apakah $-b > 0$?"</b> yang artinya <b>"Apakah $b < 0$?"</b>.
            </div>
            <div class="guide-tip">
              💡 <b>Kunci:</b> Mengetahui tanda dari $b$ langsung menjawab pertanyaan!
            </div>
            <div class="work-area" style="min-height: 9mm;">
              <span class="work-watermark">Catatan Definisi Target</span>
            </div>
          </div>

          <!-- Step 12.2 -->
          <div class="step-card">
            <div class="step-head">
              <span class="step-pill">Step 2</span>
              <span class="step-title">Uji Kemandirian Pernyataan (1) & (2)</span>
            </div>
            <div class="step-desc">
              <p>• <b>Uji (1) Saja ($b < 0$):</b> Karena $b < 0$, maka pasti $r + s = -b > 0$. Pertanyaan terjawab tegas <b>"YA"</b>. $\\implies$ <b>CUKUP</b>.</p>
              <p>• <b>Uji (2) Saja ($c > 0$):</b> $c = r \\cdot s > 0$, berarti kedua akar bertanda sama (keduanya positif atau keduanya negatif).</p>
            </div>
            <div class="guide-tip">
              🔍 <i>Contoh Kontra:</i> Akar $-2$ dan $-3 \\implies c = 6 > 0$, tapi $r + s = -5 < 0$ (bukan $>0$). Jadi (2) <b>TIDAK CUKUP</b>.
            </div>
            <div class="work-area" style="min-height: 9mm;">
              <span class="work-watermark">Uji Contoh Ekstrem</span>
            </div>
          </div>

          <!-- Step 12.3 -->
          <div class="step-card">
            <div class="step-head">
              <span class="step-pill">Step 3</span>
              <span class="step-title">Vonis Opsi Format Standar SNBT</span>
            </div>
            <div class="snbt-options">
              <div class="snbt-opt-item"><span class="snbt-key">A.</span> Pernyataan (1) SAJA cukup, tetapi (2) SAJA tidak cukup.</div>
              <div class="snbt-opt-item"><span class="snbt-key">B.</span> Pernyataan (2) SAJA cukup, tetapi (1) SAJA tidak cukup.</div>
              <div class="snbt-opt-item"><span class="snbt-key">C.</span> DUA pernyataan BERSAMA-SAMA cukup, tapi SATU saja tidak.</div>
              <div class="snbt-opt-item"><span class="snbt-key">D.</span> Pernyataan (1) SAJA cukup dan pernyataan (2) SAJA cukup.</div>
              <div class="snbt-opt-item"><span class="snbt-key">E.</span> Pernyataan (1) dan (2) tidak cukup.</div>
            </div>
            <div class="final-box">
              <span>Pilihan Jawaban SNBT (A/B/C/D/E):</span>
              <span class="answer-line" style="width: 20mm;"></span>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Footer -->
    <div class="footer">
      <span><b>Petunjuk Guru:</b> Lembar side-quest dapat dikerjakan berkelompok/mandiri sebelum memasukkan jawaban di portal Ulangan Harian.</span>
      <span>Halaman 1 dari 1 • Persamaan Kuadrat (Bab 5)</span>
    </div>
  </div>
  `;

  const fullHtml = `<!doctype html>
  <html lang="id">
    <head>
      <meta charset="utf-8" />
      <title>Lembar Side-Quest Clue Soal 11 & 12 — Persamaan Kuadrat</title>
      <style>${katexCss()}</style>
      <style>${css}</style>
    </head>
    <body>${contentHtml}</body>
  </html>`;

  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });

  const htmlPath = path.join(PREVIEW_DIR, 'sidequest.html');
  fs.writeFileSync(htmlPath, fullHtml);

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(fullHtml, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });

  const metrics = await page.evaluate(() => {
    const pageEl = document.querySelector('.page');
    return {
      clientHeight: pageEl?.clientHeight,
      scrollHeight: pageEl?.scrollHeight,
      overflow: pageEl ? pageEl.scrollHeight - pageEl.clientHeight : 0,
    };
  });

  console.log('Metrics Side-Quest A4:', metrics);

  await page.pdf({
    path: OUTPUT,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
  });

  await browser.close();

  // Generate PNG preview
  execFileSync('pdfinfo', [OUTPUT], { stdio: 'inherit' });
  execFileSync('pdftoppm', ['-png', '-r', '150', OUTPUT, path.join(PREVIEW_DIR, 'page')], {
    stdio: 'inherit',
  });

  console.log(`✅ Side-Quest PDF successfully created: ${OUTPUT}`);
}

main().catch((err) => {
  console.error('Error creating Side-Quest PDF:', err);
  process.exit(1);
});

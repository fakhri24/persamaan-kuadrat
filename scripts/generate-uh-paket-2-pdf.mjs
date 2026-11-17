#!/usr/bin/env node
/**
 * Generator PDF Soal Ulangan Harian Paket 2 — Susulan (3 halaman A4, 12 soal: 10 Wajib + 2 Bonus).
 *
 * Mengambil data langsung dari src/data/uhExerciseData.ts (uhPaket2QuestionsData)
 * dengan memakai template dan renderer shared dari generate-uh-pdf.mjs.
 *
 * Jalankan: pnpm pdf:uh2
 */
import path from 'node:path';
import { generateUhPdf } from './generate-uh-pdf.mjs';

const ROOT = process.cwd();

const PDF_CUSTOM_PAKET_2 = {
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
  11: {
    stem: 'Diketahui salah satu akar dari persamaan kuadrat berikut adalah $x_1 = 2$. Jika $x_2$ adalah akar lainnya, tentukan nilai dari $m^2 + x_2^2$!',
  },
  12: {
    stim: 'Sebuah kolam renang berbentuk persegi panjang memiliki luas permukaan air $120\\text{ m}^2$. Panjang kolam tersebut $2$ m lebih dari lebarnya. Di sekeliling tepi luar kolam dibangun jalan setapak dengan lebar seragam $2$ m pada keempat sisinya seperti tampak pada skema.',
    formula: null,
    ask: 'Berdasarkan informasi dan skema di atas, hitunglah luas jalan setapak yang mengelilingi kolam renang tersebut!',
    diagram: 'kolam-jalan',
  },
};

generateUhPdf({
  exportName: 'uhPaket2QuestionsData',
  pdfCustom: PDF_CUSTOM_PAKET_2,
  output: path.join(ROOT, 'public', 'downloads', 'uh-paket-2-soal.pdf'),
  sidequestMirror: path.join(ROOT, 'public', 'downloads', 'sidequest-paket-2-soal-11-12.pdf'),
  previewDir: path.join(ROOT, 'audit-results', 'uh-paket-2-pdf'),
  kicker: 'Evaluasi Resmi Bab 5 • Matematika SMA Kelas X (Paket Susulan)',
  mainTitle: 'ULANGAN HARIAN BAB 5: PERSAMAAN KUADRAT (PAKET 2 — SUSULAN)',
  slimTitle: 'Ulangan Harian — Persamaan Kuadrat (Paket 2 Susulan)',
  docTitle: 'Ulangan Harian Paket 2 (Susulan) — Soal Persamaan Kuadrat',
  footerText: 'Ulangan Harian Paket 2 (Susulan) • Persamaan Kuadrat (Kolom kanan untuk langkah pengerjaan sistematis)',
}).catch((error) => {
  console.error(error);
  process.exit(1);
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Bab 5 Persamaan Kuadrat — Paritas Fitur & Aksesibilitas", () => {
  test("lulus seluruh alur 4 tab, interaktivitas soal, tema, dialog, dan 0 pelanggaran WCAG", async ({
    page,
  }) => {
    /** @type {string[]} */
    const consoleErrors = [];
    /** @type {string[]} */
    const pageErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/", { waitUntil: "networkidle" });

    // 1. Tab Materi & KaTeX offline
    await expect(page.locator('[data-ui="panel-materi"] h1')).toContainText(
      "BAB 5 PERSAMAAN KUADRAT",
    );
    const katexCount = await page.locator(".katex").count();
    expect(katexCount).toBeGreaterThan(200);

    // Latihan 5.1: cek jawaban toleran format
    const exInput = page.getByLabel("Jawaban latihan-5-1-1a nomor 1. a)");
    await exInput.fill("-4, 4");
    await page.getByRole("button", { name: "Periksa Jawaban latihan-5-1-1a" }).click();
    await expect(page.locator('[data-exercise-card="latihan-5-1-1a"]')).toContainText("Hebat!");

    // Evaluasi 5: periksa jawaban & tampilkan kartu skor
    await page.getByLabel("Jawaban evaluasi nomor 4").fill("5");
    await page.getByRole("button", { name: "Periksa Jawaban Evaluasi" }).click();
    await expect(page.locator('[data-ref="evaluation-root"]')).toContainText("Skor Evaluasi:");

    // Audit aksesibilitas Tab 1 (Light)
    const axeMateriLight = await new AxeBuilder({ page }).analyze();
    expect(axeMateriLight.violations).toEqual([]);

    // Toggle Dark Mode + Audit aksesibilitas Dark
    await page.getByRole("button", { name: "Ganti Mode Gelap atau Terang" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const axeMateriDark = await new AxeBuilder({ page }).analyze();
    expect(axeMateriDark.violations).toEqual([]);

    // Kembali ke Light Mode
    await page.getByRole("button", { name: "Ganti Mode Gelap atau Terang" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // 2. Tab Alur 8 Pertemuan + Filter + Accordion
    await page.getByRole("tab", { name: "Alur 8 Pertemuan" }).click();
    await expect(page.locator('[data-ui="panel-roadmap"]')).toContainText(
      "Peta Alur Pembelajaran (8 Pertemuan)",
    );
    await page.getByRole("button", { name: "Fokus: SNBT" }).click();
    await expect(page.locator('[data-ui="panel-roadmap"] [data-ui="question-card"]')).toHaveCount(
      1,
    );
    await page.getByRole("button", { name: /Aplikasi Masalah Nyata/i }).click();
    await expect(page.locator('[data-ui="panel-roadmap"]')).toContainText("Tips Pedagogis Guru:");
    const axeRoadmap = await new AxeBuilder({ page }).analyze();
    expect(axeRoadmap.violations).toEqual([]);

    // 3. Tab Paket A & B + Hint + Skor + Dialog Reset
    await page.getByRole("tab", { name: "Paket A & B" }).click();
    const paketPanel = page.locator('[data-ui="panel-latihan"]');
    await expect(paketPanel).toContainText("Mode Kelas Terpandu (Paket A)");
    await expect(
      paketPanel.getByRole("button", { name: "Buka Petunjuk (Hint)" }).first(),
    ).toBeVisible();

    // Pilih jawaban pertama & cek skor
    const firstOpt = paketPanel.locator('input[type="radio"]').first();
    await firstOpt.check();
    await paketPanel
      .getByRole("button", { name: "Periksa Jawaban soal nomor 1", exact: true })
      .click();
    await expect(paketPanel.locator('[data-ui="feedback-box"]').first()).toBeVisible();

    // Reset Paket A via <dialog> native
    await paketPanel.getByRole("button", { name: /Reset Paket A/i }).click();
    const resetDialog = page.locator('[data-ui="reset-dialog"]');
    await expect(resetDialog).toBeVisible();
    await resetDialog.getByRole("button", { name: "Ya, Reset Jawaban" }).click();
    await expect(resetDialog).toBeHidden();

    // Pindah ke Paket B (tanpa Hint) & cek link PDF 200
    await paketPanel.getByRole("button", { name: /Paket B/i }).click();
    await expect(paketPanel).toContainText("Mode Belajar Mandiri (Paket B)");
    await expect(paketPanel.getByRole("button", { name: "Buka Petunjuk (Hint)" })).toHaveCount(0);
    const pdfHref = await paketPanel.locator('[data-ui="download-link"]').getAttribute("href");
    const pdfRes = await page.request.get(pdfHref ?? "");
    expect(pdfRes.status()).toBe(200);
    const axePaket = await new AxeBuilder({ page }).analyze();
    expect(axePaket.violations).toEqual([]);

    // 4. Tab Ulangan Harian + Peringatan Kosong + Paket 1 & 2
    await page.getByRole("tab", { name: "Ulangan Harian" }).click();
    const uhPanel = page.locator('[data-ui="panel-uh"]');
    await expect(uhPanel).toContainText("Paket 1 (UH Utama)");
    await uhPanel
      .getByRole("button", { name: "Periksa Jawaban soal nomor 1", exact: true })
      .click();
    await expect(uhPanel.getByRole("alert")).toContainText("Pilih salah satu opsi terlebih dahulu");

    // Jawab soal 1 benar (B) dan pastikan skor naik menjadi 10 / 100
    await uhPanel.getByLabel("Pilihan B soal nomor 1", { exact: true }).check();
    await uhPanel
      .getByRole("button", { name: "Periksa Jawaban soal nomor 1", exact: true })
      .click();
    await expect(uhPanel).toContainText("10 / 100");

    // Pindah ke Paket 2 Susulan
    await uhPanel.getByRole("button", { name: /Paket 2 — UH Susulan/i }).click();
    await expect(uhPanel).toContainText("Paket 2 (UH Susulan)");
    await expect(uhPanel.locator('[data-ui="question-card"]')).toHaveCount(12);
    const axeUh = await new AxeBuilder({ page }).analyze();
    expect(axeUh.violations).toEqual([]);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("laci Daftar Isi seluler berfungsi pada layar 390px tanpa pelanggaran WCAG", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Buka Daftar Isi Materi" }).click();
    const tocDialog = page.locator('[data-ui="toc-dialog"]');
    await expect(tocDialog).toBeVisible();
    const axeMobile = await new AxeBuilder({ page }).analyze();
    expect(axeMobile.violations).toEqual([]);

    await tocDialog.getByRole("button", { name: /Rangkuman 5/i }).click();
    await expect(tocDialog).toBeHidden();
  });
});

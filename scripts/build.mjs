import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const FIVE_MB = 5 * 1024 * 1024;

function summarizeDir(dirPath) {
  let fileCount = 0;
  let totalBytes = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const sub = summarizeDir(fullPath);
      fileCount += sub.fileCount;
      totalBytes += sub.totalBytes;
    } else {
      fileCount += 1;
      totalBytes += fs.statSync(fullPath).size;
    }
  }
  return { fileCount, totalBytes };
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

fs.copyFileSync(path.join(rootDir, "index.html"), path.join(distDir, "index.html"));
fs.cpSync(path.join(rootDir, "src"), path.join(distDir, "src"), { recursive: true });
fs.cpSync(path.join(rootDir, "assets"), path.join(distDir, "assets"), { recursive: true });
fs.writeFileSync(path.join(distDir, ".nojekyll"), "");

const { fileCount, totalBytes } = summarizeDir(distDir);
const sizeKb = (totalBytes / 1024).toFixed(2);
const cacheNote = totalBytes < FIVE_MB ? "memenuhi batas Zero-Cache < 5 MB" : "PERINGATAN > 5 MB";

console.log(`Build selesai: ${fileCount} berkas, ${sizeKb} KB (${cacheNote}).`);

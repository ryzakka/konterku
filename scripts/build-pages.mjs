import { copyFileSync, cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));

// dist hanya berisi hasil build. Bersihkan juga aset yang sudah dihapus dari gim.
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
cpSync("assets", "dist/assets", { recursive: true });

for (const entry of readdirSync(".", { withFileTypes: true })) {
  if (entry.isFile() && /\.(css|js)$/.test(entry.name)) {
    copyFileSync(entry.name, `dist/${entry.name}`);
  }
}

for (const page of ["klasik", "mainkan", "denah", "samping", "404"]) {
  copyFileSync(`${page}.html`, `dist/${page}.html`);
}

// Di Pages, buka gim langsung di / dan pertahankan tautan lama ke /mainkan.
copyFileSync("mainkan.html", "dist/index.html");

#!/usr/bin/env node

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

process.title = 'gen-mini';

const currentFilePath = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFilePath);

const pkgPath = path.join(currentDir, '..', 'package.json');

let pkg = {
  name: 'gen-mini',
  version: '0.1.0',
};

try {
  const pkgContent = readFileSync(pkgPath, 'utf8');
  const pkgJson = JSON.parse(pkgContent);
  pkg = { ...pkg, ...pkgJson };
} catch {
  // Gunakan default jika package.json belum ada atau tidak bisa dibaca.
}

const args = process.argv.slice(2);
const [command, ...options] = args;

const helpText = `
gen-mini / gen-func - CLI generator mini function

Usage:
  gen-mini [command] [options]
  gen-func [command] [options]

Commands:
  (tanpa command)  Jalankan interactive generate
  list             Lihat daftar fungsi yang tersedia
  generate         Generate fungsi tertentu
  help             Tampilkan bantuan ini
  version          Tampilkan versi CLI

Generate Options:
  --all             Generate semua fungsi yang tersedia
  --select          Buka pilihan interaktif
  --out=<folder>    Folder tujuan generate
  --force           Overwrite file yang sudah ada
  --dry-run         Simulasi tanpa menulis file

Install Options:
  --install         Otomatis install dependency yang dibutuhkan
  --no-install      Skip install dependency
  -y, --yes         Jawab yes untuk prompt install dependency

Examples:
  gen-mini
  gen-mini list
  gen-mini generate
  gen-mini generate --all
  gen-mini generate --all --out=src/utils
  gen-mini generate convert-image --out=src/utils --install
  gen-mini generate format-currency slugify --out=src/utils
`;

function showHelp() {
  console.log(helpText.trim());
}

function showVersion() {
  console.log(`${pkg.name} v${pkg.version}`);
}

if (command === 'help' || command === '--help' || command === '-h') {
  showHelp();
  process.exit(0);
}

if (command === 'version' || command === '--version' || command === '-v') {
  showVersion();
  process.exit(0);
}

const srcIndexPath = path.join(currentDir, '..', 'src', 'index.js');

if (!existsSync(srcIndexPath)) {
  console.error('[gen-mini] File src/index.js belum ditemukan.');
  console.error('[gen-mini] Tahap berikutnya adalah membuat src/index.js.');
  console.error('[gen-mini] File tersebut harus export async function main(context).');
  process.exit(1);
}

try {
  const srcIndexUrl = pathToFileURL(srcIndexPath).href;
  const { main } = await import(srcIndexUrl);

  if (typeof main !== 'function') {
    console.error('[gen-mini] src/index.js harus memiliki export named function main().');
    process.exit(1);
  }

  await main({
    argv: process.argv,
    args,
    command,
    options,
    cwd: process.cwd(),
    pkg,
  });
} catch (error) {
  console.error('[gen-mini] Terjadi error saat menjalankan CLI.');
  console.error(error);
  process.exit(1);
}
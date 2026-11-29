import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { bold, cyan, dim } from './ui.js';

const currentFilePath = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFilePath);
const cliRoot = path.resolve(currentDir, '..');

export function getCliRoot() {
  return cliRoot;
}

export function resolveFromCliRoot(...segments) {
  return path.resolve(cliRoot, ...segments);
}

export function resolveFromCwd(cwd, ...segments) {
  return path.resolve(cwd, ...segments);
}

export async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, {
    recursive: true,
  });
}

export async function copyFile(sourcePath, targetPath) {
  await fs.copyFile(sourcePath, targetPath);
}

export function parseGenerateArgs(tokens) {
  const ids = [];
  const options = {
    out: null,
    force: false,
    all: false,
    select: false,
    dryRun: false,
    install: null,
    yes: false,
    help: false,
  };

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];

    if (token === '--out') {
      i += 1;
      const value = tokens[i];

      if (!value || value.startsWith('--')) {
        throw new Error('Option --out membutuhkan nilai folder tujuan. Contoh: --out=src/utils');
      }

      options.out = value;
      continue;
    }

    if (token.startsWith('--out=')) {
      options.out = token.slice('--out='.length);

      if (!options.out) {
        throw new Error('Option --out tidak boleh kosong.');
      }

      continue;
    }

    if (token === '--force' || token === '-f') {
      options.force = true;
      continue;
    }

    if (token === '--all') {
      options.all = true;
      continue;
    }

    if (token === '--select') {
      options.select = true;
      continue;
    }

    if (token === '--dry-run') {
      options.dryRun = true;
      continue;
    }

    if (token === '--install') {
      options.install = true;
      continue;
    }

    if (token === '--no-install') {
      options.install = false;
      continue;
    }

    if (token === '--yes' || token === '-y') {
      options.yes = true;
      continue;
    }

    if (token === '--help' || token === '-h') {
      options.help = true;
      continue;
    }

    if (!token.startsWith('-')) {
      ids.push(token);
      continue;
    }

    throw new Error(`Option tidak dikenal: ${token}`);
  }

  return {
    ids,
    options,
  };
}

export function parseNumberList(input, max) {
  const text = String(input ?? '').trim();

  if (!text) {
    return [];
  }

  if (/^all$/i.test(text)) {
    return Array.from({ length: max }, (_, index) => index + 1);
  }

  const selected = new Set();
  const parts = text
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (/^all$/i.test(part)) {
      return Array.from({ length: max }, (_, index) => index + 1);
    }

    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);

    if (rangeMatch) {
      let start = Number(rangeMatch[1]);
      let end = Number(rangeMatch[2]);

      if (start > end) {
        [start, end] = [end, start];
      }

      if (start < 1 || end > max) {
        throw new Error(`Pilihan nomor berada di luar daftar: "${part}"`);
      }

      for (let num = start; num <= end; num += 1) {
        selected.add(num);
      }

      continue;
    }

    if (/^\d+$/.test(part)) {
      const num = Number(part);

      if (num < 1 || num > max) {
        throw new Error(`Pilihan nomor berada di luar daftar: "${part}"`);
      }

      selected.add(num);
      continue;
    }

    throw new Error(`Format pilihan tidak valid: "${part}"`);
  }

  return Array.from(selected).sort((a, b) => a - b);
}

export function printHelp() {
  console.log(`
${bold(cyan('gen-mini / gen-func'))} - CLI generator mini function

Usage:
  gen-mini [command] [options]
  gen-func [command] [options]

Commands:
  ${bold('(tanpa command)')}  Jalankan interactive generate
  ${bold('list')}             Lihat daftar fungsi yang tersedia
  ${bold('generate')}         Generate fungsi tertentu
  ${bold('help')}             Tampilkan bantuan ini
  ${bold('version')}          Tampilkan versi CLI

Generate Options:
  ${cyan('--all')}             Generate semua fungsi yang tersedia
  ${cyan('--select')}          Buka pilihan interaktif
  ${cyan('--out=<folder>')}    Folder tujuan generate
  ${cyan('--force')}           Overwrite file yang sudah ada
  ${cyan('--dry-run')}         Simulasi tanpa menulis file

Install Options:
  ${cyan('--install')}         Otomatis install dependency yang dibutuhkan
  ${cyan('--no-install')}      Skip install dependency
  ${cyan('-y, --yes')}         Jawab yes untuk prompt install dependency

Examples:
  gen-mini
  gen-mini list
  gen-mini generate
  gen-mini generate --all
  gen-mini generate --all --out=src/utils
  gen-mini generate convert-image --out=src/utils --install
  gen-mini generate format-currency slugify --out=src/utils
`);
}

export function printGenerateHelp() {
  console.log(`
Generate usage:
  gen-mini generate [function-ids...] [options]

Examples:
  gen-mini generate
  gen-mini generate --all
  gen-mini generate --select
  gen-mini generate convert-image --out=src/utils --install
  gen-mini generate format-currency --out=src/utils
  gen-mini generate slugify truncate-text --out=src/utils
  gen-mini generate --all --out=src/utils
  gen-mini generate validators --force

Options:
  --all             Generate semua fungsi
  --select          Buka pilihan interaktif
  --out=<folder>    Folder tujuan generate
  --force           Overwrite file yang sudah ada
  --dry-run         Simulasi tanpa menulis file
  --install         Otomatis install dependency yang dibutuhkan
  --no-install      Skip install dependency
  -y, --yes         Jawab yes untuk prompt install dependency
`);
}
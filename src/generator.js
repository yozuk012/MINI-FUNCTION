import path from 'node:path';
import {
  getRegistryItem,
  getUnknownRegistryIds,
} from './registry.js';
import {
  getCliRoot,
  pathExists,
  ensureDir,
  copyFile,
} from './utils.js';
import { printGenerateResult } from './ui.js';

export async function generateFunctions({
  ids,
  outDir,
  cwd,
  force = false,
  dryRun = false,
}) {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new Error('Tidak ada fungsi yang dipilih untuk di-generate.');
  }

  if (!outDir) {
    throw new Error('Folder tujuan belum ditentukan. Gunakan --out=nama-folder.');
  }

  const uniqueIds = [...new Set(ids)];

  const unknownIds = getUnknownRegistryIds(uniqueIds);

  if (unknownIds.length > 0) {
    throw new Error(`Fungsi tidak dikenal: ${unknownIds.join(', ')}`);
  }

  const cliRoot = getCliRoot();
  const targetDir = path.resolve(cwd, outDir);

  if (!dryRun) {
    await ensureDir(targetDir);
  }

  const results = [];
  const requiredDependencies = new Set();

  for (const id of uniqueIds) {
    const item = getRegistryItem(id);

    const sourcePath = path.resolve(cliRoot, item.templatePath);
    const targetPath = path.join(targetDir, item.outputFile);
    const displayTarget = path.relative(cwd, targetPath) || targetPath;

    const sourceExists = await pathExists(sourcePath);

    if (!sourceExists) {
      results.push({
        id,
        status: 'error',
        file: displayTarget,
        message: `Template tidak ditemukan: ${item.templatePath}`,
      });

      continue;
    }

    if (Array.isArray(item.dependencies)) {
      for (const dependency of item.dependencies) {
        requiredDependencies.add(dependency);
      }
    }

    const targetExists = await pathExists(targetPath);

    if (targetExists && !force) {
      results.push({
        id,
        status: 'skipped',
        file: displayTarget,
        message: 'File sudah ada. Gunakan --force untuk overwrite.',
      });

      continue;
    }

    if (dryRun) {
      results.push({
        id,
        status: targetExists ? 'dry-run:overwrite' : 'dry-run:create',
        file: displayTarget,
        message: targetExists ? 'File akan ditimpa.' : 'File akan dibuat.',
      });

      continue;
    }

    await copyFile(sourcePath, targetPath);

    results.push({
      id,
      status: targetExists ? 'overwritten' : 'created',
      file: displayTarget,
      message: targetExists ? 'File berhasil ditimpa.' : 'File berhasil dibuat.',
    });
  }

  printGenerateResult(results, targetDir, requiredDependencies);

  return {
    results,
    targetDir,
    requiredDependencies: Array.from(requiredDependencies),
  };
}
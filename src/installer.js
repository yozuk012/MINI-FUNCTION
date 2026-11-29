import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  printInfo,
  printSuccess,
  printError,
  printWarn,
} from './ui.js';

export function detectPackageManager(cwd = process.cwd()) {
  const userAgent = process.env.npm_config_user_agent || '';

  if (userAgent.includes('yarn')) {
    return {
      name: 'yarn',
    };
  }

  if (userAgent.includes('pnpm')) {
    return {
      name: 'pnpm',
    };
  }

  if (userAgent.includes('bun')) {
    return {
      name: 'bun',
    };
  }

  if (existsSync(path.join(cwd, 'yarn.lock'))) {
    return {
      name: 'yarn',
    };
  }

  if (existsSync(path.join(cwd, 'pnpm-lock.yaml'))) {
    return {
      name: 'pnpm',
    };
  }

  if (existsSync(path.join(cwd, 'bun.lockb'))) {
    return {
      name: 'bun',
    };
  }

  return {
    name: 'npm',
  };
}

export function getInstallCommand(packageManager, dependencies) {
  const deps = Array.from(new Set(dependencies));

  if (packageManager.name === 'npm') {
    return {
      command: 'npm',
      args: ['install', ...deps],
    };
  }

  return {
    command: packageManager.name,
    args: ['add', ...deps],
  };
}

export async function installDependencies(dependencies, options = {}) {
  const deps = Array.from(new Set(dependencies ?? []));

  if (deps.length === 0) {
    return {
      installed: false,
      skipped: true,
    };
  }

  const cwd = options.cwd || process.cwd();

  if (!existsSync(path.join(cwd, 'package.json'))) {
    printWarn('package.json tidak ditemukan di folder target.');
    printInfo('CLI tetap akan mencoba install dependency di folder ini.');
  }

  const packageManager = detectPackageManager(cwd);
  const { command, args } = getInstallCommand(packageManager, deps);

  printInfo(`Package manager terdeteksi: ${packageManager.name}`);
  printInfo(`Menjalankan: ${command} ${args.join(' ')}`);

  const success = await runCommand(command, args, cwd);

  if (success) {
    printSuccess(`Dependency berhasil diinstall: ${deps.join(', ')}`);
  } else {
    printError(`Gagal install dependency: ${deps.join(', ')}`);
  }

  return {
    installed: success,
    packageManager: packageManager.name,
  };
}

function runCommand(command, args, cwd) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

    child.on('error', (error) => {
      printError(`Tidak bisa menjalankan command: ${command}`);
      printError(error?.message ?? String(error));
      resolve(false);
    });

    child.on('close', (code) => {
      resolve(code === 0);
    });
  });
}
import readline from 'node:readline/promises';
import {
  getRegistry,
} from './registry.js';
import { generateFunctions } from './generator.js';
import {
  parseGenerateArgs,
  parseNumberList,
  printHelp,
  printGenerateHelp,
} from './utils.js';
import {
  printHeader,
  printInfo,
  printWarn,
  printError,
  printFunctionChoices,
} from './ui.js';
import {
  installDependencies,
  detectPackageManager,
  getInstallCommand,
} from './installer.js';

export async function main(context) {
  const {
    command,
    options = [],
    cwd = process.cwd(),
    pkg = {},
  } = context;

  try {
    if (command === 'help') {
      printHelp();
      return;
    }

    if (command === 'list') {
      printHeader(pkg);
      listFunctions();
      return;
    }

    if (!command || command === 'generate') {
      printHeader(pkg);
      await runGenerate(options, cwd);
      return;
    }

    printError(`Command tidak dikenal: ${command}`);
    printHelp();
    process.exitCode = 1;
  } catch (error) {
    printError(error?.message ?? String(error));

    if (process.env.DEBUG) {
      console.error(error);
    }

    process.exitCode = 1;
  }
}

function listFunctions() {
  const registry = getRegistry();

  if (registry.length === 0) {
    printWarn('Belum ada fungsi yang terdaftar.');
    return;
  }

  printInfo(`Total ${registry.length} fungsi tersedia.`);
  console.log('');
  printFunctionChoices(registry);
  console.log('');
  printInfo('Contoh generate interaktif:');
  console.log('gen-mini generate');
  console.log('');
  printInfo('Contoh generate langsung:');
  console.log('gen-mini generate format-currency slugify --out=src/utils');
}

async function runGenerate(tokens, cwd) {
  const { ids, options } = parseGenerateArgs(tokens);

  if (options.help) {
    printGenerateHelp();
    return;
  }

  const registry = getRegistry();

  if (registry.length === 0) {
    printWarn('Belum ada fungsi yang terdaftar.');
    return;
  }

  let selectedIds = [];

  if (options.select) {
    selectedIds = await promptSelectFunctions(registry);
  } else if (options.all) {
    selectedIds = registry.map((item) => item.id);
    printInfo('Mode --all aktif: semua fungsi dipilih.');
  } else if (ids.length > 0) {
    selectedIds = ids;
  } else {
    selectedIds = await promptSelectFunctions(registry);
  }

  if (!selectedIds.length) {
    printWarn('Tidak ada fungsi yang dipilih. Generate dibatalkan.');
    return;
  }

  printInfo(`Fungsi dipilih: ${selectedIds.join(', ')}`);

  const outDir = options.out || await promptOutDir();

  const result = await generateFunctions({
    ids: selectedIds,
    outDir,
    cwd,
    force: options.noForce ? false : true,
    dryRun: options.dryRun,
  });

  if (!options.dryRun && result.requiredDependencies.length > 0) {
    const shouldInstall = await resolveInstallDecision(
      result.requiredDependencies,
      options
    );

    if (shouldInstall) {
      const installResult = await installDependencies(
        result.requiredDependencies,
        {
          cwd,
        }
      );

      if (!installResult.installed) {
        process.exitCode = 1;
      }
    } else {
      const deps = Array.from(new Set(result.requiredDependencies));
      const packageManager = detectPackageManager(cwd);
      const { command, args } = getInstallCommand(packageManager, deps);

      printInfo(`Install dependency manual: ${command} ${args.join(' ')}`);
    }
  }
}

async function resolveInstallDecision(dependencies, options) {
  const deps = Array.from(new Set(dependencies));

  if (options.install === false) {
    printInfo('Auto install dependency dinonaktifkan (--no-install).');
    return false;
  }

  if (options.install === true) {
    return true;
  }

  if (options.yes) {
    return true;
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    printWarn(`Dependency dibutuhkan: ${deps.join(', ')}`);
    printInfo('Gunakan --install untuk otomatis install dependency.');

    return false;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answer = await rl.question(
    `Dependency dibutuhkan: ${deps.join(', ')}. Install sekarang? (Y/n) `
  );

  rl.close();

  const normalizedAnswer = answer.trim().toLowerCase();

  if (!normalizedAnswer) {
    return true;
  }

  return /^y(es)?$/.test(normalizedAnswer);
}

async function promptSelectFunctions(registry) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    printInfo('Daftar fungsi yang tersedia:');
    console.log('');
    printFunctionChoices(registry);
    console.log('');
    printInfo('Untuk memilih fungsi, gunakan command:');
    console.log('gen-mini generate format-currency slugify --out=src/utils');
    console.log('');
    printInfo('Atau generate semua fungsi:');
    console.log('gen-mini generate --all --out=src/utils');

    return [];
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log('Pilih fungsi yang ingin di-generate:');
  console.log('');
  printFunctionChoices(registry);
  console.log('');
  console.log('Ketik nomor fungsi dipisahkan koma.');
  console.log('Ketik "all" untuk memilih semua fungsi.');
  console.log('Ketik "q" untuk batal.');

  while (true) {
    const answer = await rl.question('> ');
    const trimmedAnswer = answer.trim();

    if (!trimmedAnswer) {
      continue;
    }

    if (/^q(uit)?$/i.test(trimmedAnswer)) {
      rl.close();
      return [];
    }

    if (/^all$/i.test(trimmedAnswer)) {
      rl.close();
      return registry.map((item) => item.id);
    }

    try {
      const numbers = parseNumberList(trimmedAnswer, registry.length);

      if (numbers.length > 0) {
        rl.close();

        return numbers.map((num) => registry[num - 1].id);
      }

      printWarn('Pilihan tidak valid. Silakan coba lagi.');
    } catch (error) {
      printWarn(error?.message ?? 'Pilihan tidak valid.');
    }
  }
}

async function promptOutDir(defaultOut = 'src/utils') {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    return defaultOut;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answer = await rl.question(`Folder tujuan generate [${defaultOut}]: `);

  rl.close();

  return answer.trim() || defaultOut;
}
const isColorEnabled =
  process.stdout.isTTY &&
  process.env.NO_COLOR === undefined &&
  process.env.TERM !== 'dumb';

function paint(code, text) {
  if (!isColorEnabled) {
    return String(text);
  }

  return `\x1b[${code}m${text}\x1b[0m`;
}

export function bold(text) {
  return paint('1', text);
}

export function dim(text) {
  return paint('2', text);
}

export function cyan(text) {
  return paint('36', text);
}

export function green(text) {
  return paint('32', text);
}

export function yellow(text) {
  return paint('33', text);
}

export function red(text) {
  return paint('31', text);
}

export function printHeader(pkg = {}) {
  console.log('');
  console.log(`${bold(cyan('gen-mini'))} ${dim(`v${pkg.version ?? '0.0.0'}`)}`);
  console.log(dim('CLI generator untuk mini function JavaScript'));
  console.log('');
}

export function printInfo(message) {
  console.log(`${cyan('[INFO]')} ${message}`);
}

export function printSuccess(message) {
  console.log(`${green('[OK]')} ${message}`);
}

export function printWarn(message) {
  console.log(`${yellow('[WARN]')} ${message}`);
}

export function printError(message) {
  console.error(`${red('[ERROR]')} ${message}`);
}

export function printFunctionChoices(registry) {
  registry.forEach((item, index) => {
    const number = String(index + 1).padStart(2, ' ');
    const dependencies =
      Array.isArray(item.dependencies) && item.dependencies.length > 0
        ? yellow(`  deps: ${item.dependencies.join(', ')}`)
        : '';

    console.log(`${bold(number)}. ${bold(item.id)} ${dim(`(${item.category})`)}${dependencies}`);
    console.log(`     ${item.description}`);
  });
}

export function printGenerateResult(results, targetDir, requiredDependencies) {
  console.log('');
  printInfo(`Folder tujuan: ${targetDir}`);
  console.log('');

  for (const result of results) {
    const target = `${result.id} -> ${result.file}`;

    if (result.status === 'created' || result.status === 'overwritten') {
      printSuccess(`${target} - ${result.message}`);
      continue;
    }

    if (result.status.startsWith('dry-run')) {
      console.log(`${cyan('[DRY]')} ${target} - ${result.message}`);
      continue;
    }

    if (result.status === 'skipped') {
      printWarn(`${target} - ${result.message}`);
      continue;
    }

    printError(`${target} - ${result.message}`);
  }

  const dependencies = Array.from(requiredDependencies ?? []);

  if (dependencies.length > 0) {
    console.log('');
    printWarn(`Beberapa fungsi membutuhkan dependency: ${dependencies.join(', ')}`);
    printInfo(`Jalankan di project target: npm install ${dependencies.join(' ')}`);
  }

  console.log('');
}
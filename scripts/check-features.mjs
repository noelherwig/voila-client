// Checks the Gherkin features and the file names in tests/integration and tests/e2e. ESLint does
// not read .feature files. The rules are in tests/CLAUDE.md.
// Usage: pnpm features:check
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const AXE_STEP_TEXT = 'the page has no accessibility violations';
const OUTLINE_KEYWORD = /^(Scenario Outline|Scenario Template|Examples|Scenarios):/;
const SCENARIO_KEYWORD = /^(Scenario|Example):/;
const SECTION_KEYWORD = /^(Feature|Background|Rule):/;
const STEP_KEYWORD = /^(Given|When|Then|And|But|\*)\s/;
const DOC_STRING_DELIMITER = /^("""|```)/;

/**
 * Finds the files in a layer folder that do not follow the rules in tests/CLAUDE.md.
 *
 * @param files Each file in the layer folder: the path relative to that folder, with forward slashes,
 * and the content of each feature file.
 * @returns A message for each problem.
 */
export function findFeatureProblems(files) {
  return files.flatMap(({ path, content }) => [
    ...findFileNameProblems(path),
    ...(path.endsWith('.feature') ? findScenarioProblems(path, content) : []),
  ]);
}

function findFileNameProblems(path) {
  const areaMatch = /^@([^/]+)\/(.+)$/.exec(path);

  if (areaMatch) {
    const [, area, fileName] = areaMatch;

    return fileName === `${area}.feature` || fileName === `${area}.steps.ts`
      ? []
      : [`${path}: name the files in @${area} "${area}.feature" and "${area}.steps.ts".`];
  }

  const isAreaFile = path.endsWith('.feature') || path.endsWith('.steps.ts');

  return isAreaFile && path !== 'shared.steps.ts'
    ? [`${path}: put the file in an @<area> folder.`]
    : [];
}

function findScenarioProblems(path, content) {
  const problems = [];
  const scenarios = [];
  let currentScenario;
  let isInDocString = false;

  content.split(/\r?\n/).forEach((line, index) => {
    const trimmedLine = line.trim();
    const lineNumber = index + 1;

    if (DOC_STRING_DELIMITER.test(trimmedLine)) {
      isInDocString = !isInDocString;

      return;
    }

    if (isInDocString) {
      return;
    }

    const outlineMatch = OUTLINE_KEYWORD.exec(trimmedLine);

    if (outlineMatch) {
      problems.push(
        `${path}:${lineNumber}: write one case in each scenario. Do not use "${outlineMatch[1]}".`,
      );
      currentScenario = undefined;

      return;
    }

    if (SCENARIO_KEYWORD.test(trimmedLine)) {
      currentScenario = { lineNumber, steps: [] };
      scenarios.push(currentScenario);

      return;
    }

    if (SECTION_KEYWORD.test(trimmedLine)) {
      currentScenario = undefined;

      return;
    }

    const stepMatch = STEP_KEYWORD.exec(trimmedLine);

    if (stepMatch && currentScenario) {
      currentScenario.steps.push(toStep(stepMatch[1], trimmedLine, currentScenario.steps.at(-1)));
    }
  });

  return [...problems, ...scenarios.flatMap((scenario) => findStepProblems(path, scenario))];
}

function toStep(keyword, trimmedLine, previousStep) {
  const isConjunction = keyword === 'And' || keyword === 'But' || keyword === '*';

  return {
    keyword: isConjunction && previousStep ? previousStep.keyword : keyword,
    text: trimmedLine.slice(keyword.length).trim(),
  };
}

function findStepProblems(path, { lineNumber, steps }) {
  const location = `${path}:${lineNumber}`;
  const [firstStep] = steps;
  const lastStep = steps.at(-1);

  if (!firstStep || !lastStep) {
    return [`${location}: the scenario has no steps.`];
  }

  const problems = [];

  if (firstStep.keyword !== 'Given') {
    problems.push(`${location}: start the scenario with a Given step that sets the start state.`);
  }

  if (lastStep.keyword !== 'Then' || lastStep.text !== AXE_STEP_TEXT) {
    problems.push(`${location}: end the scenario with "Then ${AXE_STEP_TEXT}".`);
  }

  return problems;
}

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? listFiles(join(directory, entry.name)) : [join(directory, entry.name)],
  );
}

if (import.meta.main) {
  const problems = ['integration', 'e2e'].flatMap((layer) => {
    const layerDir = resolve(import.meta.dirname, '..', 'tests', layer);
    const files = listFiles(layerDir).map((filePath) => {
      const path = relative(layerDir, filePath).split(sep).join('/');

      return path.endsWith('.feature')
        ? { path, content: readFileSync(filePath, 'utf8') }
        : { path };
    });

    return findFeatureProblems(files).map((problem) => `tests/${layer}/${problem}`);
  });

  if (problems.length > 0) {
    console.error('The features do not follow the rules in tests/CLAUDE.md:');
    problems.forEach((problem) => console.error(`- ${problem}`));
    process.exit(1);
  }

  console.log('All files in tests/integration and tests/e2e follow the rules.');
}

// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const boundaries = require('eslint-plugin-boundaries');
const prettier = require('eslint-config-prettier');
const vitest = require('@vitest/eslint-plugin');
const jsdoc = require('eslint-plugin-jsdoc');
const stylistic = require('@stylistic/eslint-plugin');
const playwright = require('eslint-plugin-playwright');
const testingLibrary = require('eslint-plugin-testing-library');
const oneFunctionPerFile = require('./eslint-rules/one-function-per-file');
const componentFolder = require('./eslint-rules/component-folder');
const templateNoLogic = require('./eslint-rules/template-no-logic');

/** Matches describe(), describe.only() and describe.skip() calls in test files. */
const DESCRIBE_CALL = '[callee.name="describe"], [callee.object.name="describe"]';

/** Matches a vi.fn() or vi.spyOn() call. */
const VI_DOUBLE_CALL = '[callee.object.name="vi"][callee.property.name=/^(fn|spyOn)$/]';

/** Matches a variable name that does not tell the role: a fake, a spy or a mock. */
const TEST_DOUBLE_WITHOUT_ROLE = '[id.type="Identifier"][id.name!=/^fake|(Spy|Mock)$/]';

const TEST_DOUBLE_MESSAGE =
  'Name a test double after its role: fakeStorage, consoleErrorSpy or saveMock.';

/** Matches a Given(), When() or Then() call in a step file. */
const BDD_STEP_CALL = 'CallExpression[callee.name=/^(Given|When|Then)$/]';

/**
 * Blocks JavaScript private members (`#name`). The project uses the TypeScript `private` keyword.
 * Each block that sets `no-restricted-syntax` must include this entry, because ESLint replaces
 * the options of a rule and does not merge them.
 */
const NO_PRIVATE_IDENTIFIER = {
  selector: 'PrivateIdentifier',
  message: 'Write a `private` member, not a `#` member.',
};

/**
 * Blocks an import path into libs/ui. The app imports a helm component as @spartan-ng/helm/<name>.
 * Each block that sets `no-restricted-imports` must include this entry, because ESLint replaces
 * the options of a rule and does not merge them.
 */
const NO_LIBS_UI_PATH = {
  group: ['**/libs/ui/**'],
  message: 'Import a helm component as @spartan-ng/helm/<name>.',
};

/** The browser APIs that components and services get through DOCUMENT or an InjectionToken. */
const BROWSER_GLOBALS = ['window', 'document', 'localStorage', 'matchMedia'].map((name) => ({
  name,
  message: 'Inject the browser API through DOCUMENT or an InjectionToken. See theme-tokens.ts.',
}));

/**
 * Turns each warning of a plugin configuration into an error. A warning does not fail CI.
 *
 * @param {Record<string, any>} rules The rules of the plugin configuration.
 * @returns {Record<string, any>} The same rules, with "error" in place of "warn".
 */
function toErrorRules(rules) {
  return Object.fromEntries(
    Object.entries(rules).map(([ruleName, setting]) => {
      if (setting === 'warn') {
        return [ruleName, 'error'];
      }

      return Array.isArray(setting) && setting[0] === 'warn'
        ? [ruleName, ['error', ...setting.slice(1)]]
        : [ruleName, setting];
    }),
  );
}

/**
 * Local rule: coverage-ignore comments are not allowed.
 * Change the design of untestable code or remove it. Do not hide it from the report.
 */
const noCoverageIgnore = {
  meta: {
    type: 'problem',
    messages: {
      forbidden: 'Coverage-ignore comments are not allowed. Test this code, or remove it.',
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (/\b(v8|c8|istanbul)\s+ignore\b/.test(comment.value)) {
            context.report({ loc: comment.loc ?? { line: 1, column: 0 }, messageId: 'forbidden' });
          }
        }
      },
    };
  },
};

module.exports = defineConfig([
  {
    ignores: [
      'dist/**',
      'coverage/**',
      '.angular/**',
      'playwright-report/**',
      'test-results/**',
      '.features-gen/**',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: __dirname },
    },
    processor: angular.processInlineTemplates,
    plugins: {
      local: {
        rules: {
          'no-coverage-ignore': noCoverageIgnore,
          'one-function-per-file': oneFunctionPerFile,
          'component-folder': componentFolder,
        },
      },
    },
    rules: {
      'local/no-coverage-ignore': 'error',
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
    },
  },
  {
    // No inline eslint-disable comments in application code.
    files: ['src/**/*.ts', 'src/**/*.html'],
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' },
  },
  {
    // Architecture boundaries for application code.
    files: ['src/**/*.ts'],
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: { project: './tsconfig.json' } },
      'boundaries/elements': [
        { type: 'core', pattern: 'src/app/core' },
        // One element for each page: the route targets.
        { type: 'page', pattern: 'src/app/pages/*' },
        { type: 'feature', pattern: 'src/app/features/*' },
        { type: 'shared', pattern: 'src/app/shared' },
        { type: 'testing', pattern: 'src/testing' },
        { type: 'ui', pattern: 'libs/ui/*' },
        { type: 'open-api', pattern: 'src/open-api' },
        { type: 'environment', pattern: 'src/environments' },
      ],
      'boundaries/files': [
        { pattern: '**/*.spec.ts', category: 'test' },
        // Root files: app.ts, app.config.ts, app.routes.ts
        { pattern: 'src/app/*.ts', category: 'root' },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { file: { categories: 'root' } },
              allow: { to: { element: { types: ['page', 'core', 'feature', 'shared', 'ui'] } } },
            },
            {
              from: { file: { categories: 'root' } },
              allow: { to: { file: { categories: 'root' } } },
            },
            {
              from: { element: { type: 'core' } },
              allow: { to: { element: { types: ['core', 'shared', 'ui', 'environment'] } } },
            },
            {
              // A page does not import a different page.
              from: { element: { type: 'page' } },
              allow: { to: { element: { types: ['feature', 'core', 'shared', 'ui'] } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: { to: { element: { types: ['core', 'shared', 'ui', 'open-api'] } } },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { types: ['shared', 'ui'] } } },
            },
            {
              from: { file: { categories: 'test' } },
              allow: { to: { element: { type: 'testing' } } },
            },
          ],
        },
      ],
    },
  },
  {
    // JSDoc on each exported function, class and type, and on the public methods of exported
    // classes. Private helpers do not need JSDoc. This does not apply to libs/ui (generated code).
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    extends: [jsdoc.configs['flat/recommended-typescript-error']],
    rules: {
      'jsdoc/require-jsdoc': [
        'error',
        {
          // Without this option, lint-staged (eslint --fix) adds empty comments.
          enableFixer: false,
          // Only exported code needs JSDoc. Private helpers do not need JSDoc. Inline callbacks
          // (arguments, object properties such as loadComponent or factory) do not need JSDoc.
          require: { FunctionDeclaration: false },
          contexts: [
            ':matches(ExportNamedDeclaration, ExportDefaultDeclaration) > FunctionDeclaration',
            'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression)',
            ':matches(ExportNamedDeclaration, ExportDefaultDeclaration) > ClassDeclaration',
            'ExportNamedDeclaration > TSInterfaceDeclaration',
            'ExportNamedDeclaration > TSTypeAliasDeclaration',
            // Public methods of exported classes. Constructors are not methods.
            ':matches(ExportNamedDeclaration, ExportDefaultDeclaration) > ClassDeclaration > ClassBody > MethodDefinition[kind!="constructor"]:not([accessibility="private"], [accessibility="protected"], [key.type="PrivateIdentifier"])',
          ],
        },
      ],
      'jsdoc/require-description': ['error', { contexts: ['any'] }],
      'jsdoc/require-description-complete-sentence': 'error',
      // One empty line between the summary and the tags.
      'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
    },
  },
  {
    // Helpers in test files do not need JSDoc.
    files: ['src/**/*.spec.ts'],
    rules: { 'jsdoc/require-jsdoc': 'off' },
  },
  {
    // Descriptive names. ESLint checks two parts: boolean names start with is, has, should or can,
    // and generic names are not allowed. Review checks the rest (the name says what it holds and
    // names its subject; a function name starts with a verb, or with "to" for a conversion).
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    rules: {
      '@typescript-eslint/naming-convention': [
        'error',
        {
          // Generic names, event names such as onClick or handleSave, and a $ suffix. A name tells
          // the result of the code, not the event or the type.
          selector: ['variable', 'parameter', 'classProperty', 'function', 'classMethod'],
          format: null,
          custom: {
            regex:
              '^((result|results|data|value|values|item|items|temp|tmp|obj|res|ret|val|info|flag|isValid|[a-z])|(on|handle)[A-Z]\\w*|.+\\$)$',
            match: false,
          },
        },
        {
          selector: ['variable', 'parameter'],
          types: ['boolean'],
          format: ['PascalCase'],
          prefix: ['is', 'has', 'should', 'can'],
          leadingUnderscore: 'allow',
          custom: { regex: '\\$$', match: false },
        },
        {
          // A number constant with a measure word names its unit: AXIS_HEIGHT_PX, not AXIS_HEIGHT.
          selector: 'variable',
          modifiers: ['const'],
          types: ['number'],
          filter: {
            regex:
              '(^|_)(HEIGHT|WIDTH|SIZE|GAP|OFFSET|RADIUS|DELAY|TIMEOUT|DURATION|INTERVAL|TTL)(_|$)',
            match: true,
          },
          format: null,
          custom: { regex: '_(PX|REM|MS|S|MIN|DAYS|PERCENT|BYTES)$', match: true },
        },
        {
          // No $ suffix, also not for an observable. The name says what the code gives.
          selector: ['objectLiteralProperty', 'typeProperty'],
          format: null,
          custom: { regex: '\\$$', match: false },
        },
        {
          // A class name tells the task, not the Angular type: ThemeSettings, not ThemeService.
          selector: 'class',
          format: null,
          custom: { regex: '(Service|Component|Directive)$', match: false },
        },
        {
          // Angular's ErrorHandler interface requires the name handleError.
          selector: 'classMethod',
          filter: { regex: '^handleError$', match: true },
          format: null,
        },
        {
          // Destructured names come from the API that gives them. They also get no $ suffix.
          selector: ['variable', 'parameter'],
          modifiers: ['destructured'],
          format: null,
          custom: { regex: '\\$$', match: false },
        },
      ],
    },
  },
  {
    // Private members use the TypeScript `private` keyword. This does not apply to libs/ui.
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    rules: { 'no-restricted-syntax': ['error', NO_PRIVATE_IDENTIFIER] },
  },
  {
    // The layout classes of a component go on a root element in its template, not on the host.
    // This does not apply to libs/ui, where Spartan sets the host classes.
    files: ['src/app/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        NO_PRIVATE_IDENTIFIER,
        {
          selector:
            'Decorator[expression.callee.name="Component"] Property[key.name="host"] > ObjectExpression > Property:matches([key.name="class"], [key.value="class"])',
          message:
            'Put the layout classes on a root element in the template, not in `host: { class }`.',
        },
      ],
    },
  },
  {
    // Gherkin steps: function-style steps and Cucumber expressions with typed parameters. This
    // block replaces the no-restricted-syntax options of the block above for tests/, so it also
    // includes NO_PRIVATE_IDENTIFIER. eslint-plugin-playwright checks the waits and the locators.
    files: ['tests/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        NO_PRIVATE_IDENTIFIER,
        {
          selector: 'Decorator',
          message: 'Write function-style steps: Given(text, function). Do not use decorators.',
        },
        {
          selector: 'ClassDeclaration',
          message: 'Write function-style steps: Given(text, function). Do not use classes.',
        },
        {
          selector: `${BDD_STEP_CALL} > Literal.arguments:first-child[regex]`,
          message: 'Write the step text as a Cucumber expression: {string}, {word} or {int}.',
        },
        {
          selector: `${BDD_STEP_CALL} > :function > Identifier.params:not([typeAnnotation])`,
          message: 'Give the step parameter a type: path: string.',
        },
      ],
    },
  },
  {
    // eslint-plugin-playwright finds a missing await, fixed waits and CSS locators.
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...toErrorRules(playwright.configs['flat/recommended'].rules),
      // The <html> element has no role. locator('html') is the only exception.
      'playwright/no-raw-locators': ['error', { allowed: ['html'] }],
      // A step of playwright-bdd is not a test() block. This rule reports each expect in a step.
      'playwright/no-standalone-expect': 'off',
    },
  },
  {
    // Steps import Given, When, Then and expect from fixtures.ts. playwright-bdd loads each step
    // file through the glob in playwright.config.ts, so a step file does not import another one.
    files: ['tests/integration/**/*.ts', 'tests/e2e/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['@playwright/test', 'playwright-bdd'].map((name) => ({
            name,
            message: 'Import Given, When, Then and expect from tests/fixtures.ts.',
          })),
          patterns: [
            {
              group: ['**/*.steps', '**/*.steps.ts'],
              message: 'Do not import a step file. playwright-bdd loads each step file.',
            },
          ],
        },
      ],
    },
  },
  {
    // Components and services inject the browser APIs. Tests can then replace them with fakes.
    files: ['src/app/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: { 'no-restricted-globals': ['error', ...BROWSER_GLOBALS] },
  },
  {
    // The app imports a helm component through its path alias, not through a path into libs/ui.
    files: ['src/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [NO_LIBS_UI_PATH] }] },
  },
  {
    // A page is thin: it does not inject, store or load data. A feature owns that.
    files: ['src/app/pages/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@angular/core',
              importNames: ['inject', 'signal', 'computed', 'linkedSignal', 'resource', 'effect'],
              message: 'A page has no state. Put the state in a feature component.',
            },
            {
              name: '@angular/core/rxjs-interop',
              message: 'A page has no state. Put the state in a feature component.',
            },
            {
              name: '@angular/common/http',
              message: 'A page does not load data. Put the request in a feature.',
            },
          ],
          patterns: [NO_LIBS_UI_PATH],
        },
      ],
    },
  },
  {
    // The top-level routes load only pages and the shell (ADR-0013). \x2F is a slash in the
    // selector regex.
    files: ['src/app/app.routes.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        NO_PRIVATE_IDENTIFIER,
        {
          selector: String.raw`ImportExpression > Literal[value!=/^(\.\x2F|@)(pages\x2F|core\x2Fshell\x2Fshell$)/]`,
          message: 'The top-level routes load only pages from src/app/pages and the shell.',
        },
      ],
    },
  },
  {
    // One function per file, named after the file, with its own spec file. No barrel files.
    files: ['src/app/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: { 'local/one-function-per-file': 'error' },
  },
  {
    // Each component has its own folder, a separate template file and its own spec file.
    files: ['src/app/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'local/component-folder': 'error',
      '@angular-eslint/component-max-inline-declarations': ['error', { template: 0 }],
    },
  },
  {
    // Angular rules: @Service(), the default change detection, signals and no global document.
    // This does not apply to libs/ui. The Spartan code there sets changeDetection.
    files: ['src/**/*.ts'],
    rules: {
      '@angular-eslint/prefer-service-decorator': 'error',
      '@angular-eslint/prefer-on-push-component-change-detection': [
        'error',
        { allowExplicitOnPush: false },
      ],
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-output-emitter-ref': 'error',
      '@angular-eslint/prefer-signal-model': 'error',
      '@angular-eslint/no-global-document': 'error',
      '@angular-eslint/no-uncalled-signals': 'error',
      '@angular-eslint/computed-must-return': 'error',
      '@angular-eslint/reactive-context-must-read-signal': 'error',
    },
  },
  {
    // The Spartan CLI generates the helm code. Keep the Spartan conventions there.
    files: ['libs/ui/**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': 'off',
      '@angular-eslint/component-selector': 'off',
      '@angular-eslint/no-input-rename': 'off',
      '@angular-eslint/no-output-rename': 'off',
      '@typescript-eslint/explicit-member-accessibility': 'off',
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
    },
  },
  {
    files: ['**/*.spec.ts', 'tests/**/*.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-empty-function': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    plugins: { local: { rules: { 'template-no-logic': templateNoLogic } } },
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      '@angular-eslint/template/no-any': 'error',
      '@angular-eslint/template/no-non-null-assertion': 'error',
      // A template reads signals. Logic goes to a computed signal in the component.
      'local/template-no-logic': 'error',
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [eslint.configs.recommended],
    languageOptions: {
      globals: {
        require: 'readonly',
        module: 'writable',
        __dirname: 'readonly',
        process: 'readonly',
        console: 'readonly',
      },
    },
  },
  prettier,
  {
    // An empty line after each block statement when a different statement follows. This does not
    // apply to libs/ui (generated code).
    files: ['**/*.{ts,js,mjs,cjs,mts}'],
    ignores: ['libs/ui/**'],
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: 'block-like', next: '*' },
      ],
    },
  },
  {
    // eslint-plugin-testing-library checks the async queries, the screen queries and the access to
    // DOM nodes. no-node-access reports only in files that import Testing Library, so the local
    // selector for querySelector below stays.
    files: ['src/**/*.spec.ts'],
    ...testingLibrary.configs['flat/angular'],
    rules: toErrorRules(testingLibrary.configs['flat/angular'].rules),
  },
  {
    // Unit tests: arrange, act and assert blocks, one case per test.
    // This block comes after `prettier`. eslint-config-prettier turns off the vitest padding rules.
    // These rules only add empty lines. They do not conflict with Prettier.
    files: ['src/**/*.spec.ts'],
    plugins: { vitest },
    rules: {
      'vitest/padding-around-describe-blocks': 'error',
      'vitest/padding-around-test-blocks': 'error',
      'vitest/padding-around-expect-groups': 'error',
      'vitest/no-focused-tests': 'error',
      'vitest/expect-expect': 'error',
      'vitest/valid-title': [
        'error',
        {
          mustMatch: {
            it: ['^should ', 'Start every test name with "should".'],
            test: ['^should ', 'Start every test name with "should".'],
          },
        },
      ],
      'no-restricted-syntax': [
        'error',
        NO_PRIVATE_IDENTIFIER,
        {
          // The top-level describe has the name of the code under test, for example errorInterceptor.
          // A nested describe names a behaviour and starts with a capital letter.
          selector: `:matches(${DESCRIBE_CALL}) :matches(${DESCRIBE_CALL}) > Literal.arguments:first-child[value=/^[^A-Z]/]`,
          message:
            'Start the name of a nested describe with a capital letter: "Stored preference".',
        },
        {
          selector: 'MemberExpression[property.name="each"]',
          message: 'Write one test per case. Do not use it.each, test.each or describe.each.',
        },
        {
          selector: `:matches(${DESCRIBE_CALL}) > :function > BlockStatement > :matches(FunctionDeclaration, ClassDeclaration)`,
          message: 'Do not put helpers in a describe. Put them at the bottom of the file.',
        },
        {
          selector: `:matches(${DESCRIBE_CALL}) > :function > BlockStatement > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression).init`,
          message: 'Do not put helpers in a describe. Put them at the bottom of the file.',
        },
        {
          selector:
            'Program > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression).init',
          message: 'Write helpers as function declarations: function name() {}.',
        },
        {
          selector: 'Program > ClassDeclaration',
          message: 'Write helpers as function declarations, not as classes.',
        },
        {
          selector: `Program > FunctionDeclaration ~ ExpressionStatement > CallExpression.expression:matches(${DESCRIBE_CALL})`,
          message: 'Put helper functions at the bottom of the file, after the describe blocks.',
        },
        {
          selector: `Program > ExpressionStatement:has(> CallExpression.expression:matches(${DESCRIBE_CALL})) ~ VariableDeclaration`,
          message: 'Put shared constants at the top of the file, before the describe blocks.',
        },
        {
          // A test double that vi.fn() or vi.spyOn() makes, also with a chained call such as
          // .mockImplementation().
          selector: `VariableDeclarator${TEST_DOUBLE_WITHOUT_ROLE} > CallExpression.init${VI_DOUBLE_CALL}`,
          message: TEST_DOUBLE_MESSAGE,
        },
        {
          selector: `VariableDeclarator${TEST_DOUBLE_WITHOUT_ROLE} > CallExpression.init > MemberExpression.callee > CallExpression.object${VI_DOUBLE_CALL}`,
          message: TEST_DOUBLE_MESSAGE,
        },
        {
          selector:
            'CallExpression > MemberExpression.callee[property.name=/^(mockRestore|restoreAllMocks)$/]',
          message: 'Do not restore spies. Vitest restores each spy after each test.',
        },
        {
          selector:
            'CallExpression > MemberExpression.callee[property.name=/^querySelector(All)?$/]',
          message: 'Find elements the way a user finds them: getByRole first. See docs/testing.md.',
        },
      ],
      'no-warning-comments': ['error', { terms: ['arrange', 'act', 'assert'], location: 'start' }],
    },
  },
  {
    // A file name tells the task, without an Angular type or a type suffix: theme-settings.ts, not
    // theme.service.ts or theme.types.ts. This block comes last. No other block replaces it.
    files: [
      'src/app/**/*.{component,service,directive,types,model,interface}.ts',
      'src/app/**/*.{component,service,directive,types,model,interface}.spec.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        NO_PRIVATE_IDENTIFIER,
        {
          selector: 'Program',
          message:
            'Remove the type suffix from the file name. Name the file after its task: theme-settings.ts.',
        },
      ],
    },
  },
]);

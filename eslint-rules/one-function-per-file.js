// Local ESLint rule: one function per file in src/app.
// - A plain function file exports one function. The function name is the file name in camelCase
//   (is-late.ts exports isLate). It can also export its own types.
// - Each function file has a spec file next to it (<name>.spec.ts or <name>.integration.spec.ts).
// - No barrel files: no index.ts and no re-exports (export ... from).
// Files that export a class (components, services, directives) are not plain function files.
const { existsSync } = require('node:fs');
const { basename, dirname, join } = require('node:path');

/**
 * Converts a kebab-case or dotted file name to camelCase.
 *
 * @param {string} name The file name without the .ts extension.
 * @returns {string} The name in camelCase.
 */
function toCamelCase(name) {
  return name.replace(/[-.]([a-z0-9])/g, (_match, letter) => letter.toUpperCase());
}

/**
 * Tells if a node is a function expression or an arrow function.
 *
 * @param {import('estree').Node | null | undefined} node The node to check.
 * @returns {boolean} True for a function expression or an arrow function.
 */
function isFunctionNode(node) {
  return node?.type === 'ArrowFunctionExpression' || node?.type === 'FunctionExpression';
}

module.exports = {
  meta: {
    type: 'suggestion',
    messages: {
      barrelFile: 'Do not write barrel files. Import from the file that declares the code.',
      reExport: 'Do not re-export. Import from the file that declares the code.',
      oneFunction: 'Export one function per file. Move "{{name}}" to its own file.',
      onlyFunction:
        'A function file exports only its function and its types. Move the shared constant "{{name}}" to <noun>.ts.',
      fileName: 'The function in "{{file}}.ts" must be named "{{expected}}", not "{{name}}".',
      missingSpec: 'Write a spec file for "{{name}}": {{file}}.spec.ts.',
    },
    schema: [],
  },
  create(context) {
    const filename = context.physicalFilename;
    const base = basename(filename, '.ts');
    const functions = [];
    const values = [];
    let hasClass = false;

    return {
      Program(node) {
        if (base === 'index') {
          context.report({ node, messageId: 'barrelFile' });
        }
      },
      ExportAllDeclaration(node) {
        context.report({ node, messageId: 'reExport' });
      },
      ExportNamedDeclaration(node) {
        if (node.source) {
          context.report({ node, messageId: 'reExport' });
          return;
        }

        const declaration = node.declaration;
        if (!declaration) {
          for (const specifier of node.specifiers) {
            if (specifier.exportKind !== 'type') {
              values.push({ name: specifier.exported.name, node: specifier });
            }
          }

          return;
        }

        if (declaration.type === 'FunctionDeclaration') {
          functions.push({ name: declaration.id.name, node: declaration });
        } else if (declaration.type === 'ClassDeclaration') {
          hasClass = true;
        } else if (declaration.type === 'VariableDeclaration') {
          for (const declarator of declaration.declarations) {
            const entry = { name: declarator.id.name, node: declarator };
            (isFunctionNode(declarator.init) ? functions : values).push(entry);
          }
        } else if (declaration.type === 'TSEnumDeclaration') {
          values.push({ name: declaration.id.name, node: declaration });
        }
      },
      'Program:exit'() {
        if (hasClass || functions.length === 0) {
          return;
        }

        const [first, ...extra] = functions;
        for (const entry of extra) {
          context.report({
            node: entry.node,
            messageId: 'oneFunction',
            data: { name: entry.name },
          });
        }

        for (const entry of values) {
          context.report({
            node: entry.node,
            messageId: 'onlyFunction',
            data: { name: entry.name },
          });
        }

        const expected = toCamelCase(base);
        if (first.name !== expected) {
          context.report({
            node: first.node,
            messageId: 'fileName',
            data: { file: base, expected, name: first.name },
          });
        }

        const directory = dirname(filename);
        const hasSpec = ['.spec.ts', '.integration.spec.ts'].some((suffix) =>
          existsSync(join(directory, `${base}${suffix}`)),
        );
        if (!hasSpec) {
          context.report({
            node: first.node,
            messageId: 'missingSpec',
            data: { name: first.name, file: base },
          });
        }
      },
    };
  },
};

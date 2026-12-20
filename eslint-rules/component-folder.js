// Local ESLint rule: each component has its own folder in src/app.
// - The folder has the same name as the component file (shell/shell.ts).
// - The template is a separate file with the same name (templateUrl: './shell.html').
// - The component has its own unit spec file (shell.spec.ts). An integration spec
//   (shell.integration.spec.ts) is optional. It tests behaviour that needs a real browser.
const { existsSync } = require('node:fs');
const { basename, dirname, join } = require('node:path');

/**
 * Finds the object that is given to the @Component decorator of a class.
 *
 * @param {any} classNode The class declaration.
 * @returns {any} The object expression, or undefined when the class is not a component.
 */
function findComponentMetadata(classNode) {
  const decorator = (classNode.decorators ?? []).find(
    ({ expression }) =>
      expression.type === 'CallExpression' && expression.callee.name === 'Component',
  );
  const argument = decorator?.expression.arguments[0];
  return argument?.type === 'ObjectExpression' ? argument : undefined;
}

module.exports = {
  meta: {
    type: 'suggestion',
    messages: {
      folder: 'Put the component in its own folder: {{base}}/{{base}}.ts.',
      templateUrl: "Put the template in a separate file: templateUrl: './{{base}}.html'.",
      missingSpec: 'Write a spec file for the component: {{base}}.spec.ts.',
    },
    schema: [],
  },
  create(context) {
    const filename = context.physicalFilename;
    const base = basename(filename, '.ts');
    const directory = dirname(filename);

    return {
      ClassDeclaration(node) {
        const metadata = findComponentMetadata(node);
        if (!metadata) {
          return;
        }

        if (basename(directory) !== base) {
          context.report({ node: node.id ?? node, messageId: 'folder', data: { base } });
        }

        const templateUrl = metadata.properties.find(
          (property) => property.type === 'Property' && property.key.name === 'templateUrl',
        );
        if (templateUrl?.value.value !== `./${base}.html`) {
          context.report({
            node: templateUrl ?? metadata,
            messageId: 'templateUrl',
            data: { base },
          });
        }

        const hasSpec = existsSync(join(directory, `${base}.spec.ts`));
        if (!hasSpec) {
          context.report({ node: node.id ?? node, messageId: 'missingSpec', data: { base } });
        }
      },
    };
  },
};

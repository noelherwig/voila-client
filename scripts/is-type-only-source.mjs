// Tells if a TypeScript file contains only types. The compiler removes such a file completely,
// so no test can load it. The coverage check uses this function.
import ts from 'typescript';

const EMPTY_MODULE_MARKER = /^export\s*\{\s*\};?$/;

/**
 * Tells if a TypeScript source contains only types, interfaces and type imports.
 *
 * @param {string} sourceCode The content of the TypeScript file.
 * @returns {boolean} True when the compiled JavaScript contains no code.
 */
export function isTypeOnlySource(sourceCode) {
  const { outputText } = ts.transpileModule(sourceCode, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      removeComments: true,
    },
  });
  const compiledCode = outputText.trim();

  return compiledCode === '' || EMPTY_MODULE_MARKER.test(compiledCode);
}

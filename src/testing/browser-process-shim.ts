// jest-dom loads a Node-only dependency (picocolors) that reads `process`.
// Browser mode has no `process`. This file adds an empty `process` before jest-dom loads.
const globalScope = globalThis as { process?: unknown };
globalScope.process ??= { env: {}, argv: [] };

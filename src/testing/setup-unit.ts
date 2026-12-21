import '@testing-library/jest-dom/vitest';

// jsdom does not lay out the page, so it has no scrollIntoView. Components can then call it, and
// tests can spy on it.
Element.prototype.scrollIntoView = () => undefined;

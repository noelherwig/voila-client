import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LOCAL_STORAGE, WINDOW } from './browser-tokens';

describe('Browser tokens', () => {
  it('should give the window of the document', () => {
    const browserWindow = TestBed.inject(WINDOW);

    expect(browserWindow).toBe(TestBed.inject(DOCUMENT).defaultView);
  });

  it('should fail when the document has no window', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: { defaultView: null } }],
    });

    expect(() => TestBed.inject(WINDOW)).toThrow('The document has no browser window.');
  });

  it('should give the local storage of the window', () => {
    const localStorage = TestBed.inject(LOCAL_STORAGE);

    expect(localStorage).toBe(TestBed.inject(WINDOW).localStorage);
  });
});

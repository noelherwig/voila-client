import { DOCUMENT, inject, InjectionToken } from '@angular/core';

/** The browser window of the document. */
export const WINDOW = new InjectionToken<Window>('WINDOW', {
  providedIn: 'root',
  factory: () => {
    const browserWindow = inject(DOCUMENT).defaultView;
    if (!browserWindow) {
      throw new Error('The document has no browser window.');
    }

    return browserWindow;
  },
});

/** The local storage of the browser window. */
export const LOCAL_STORAGE = new InjectionToken<Storage>('LOCAL_STORAGE', {
  providedIn: 'root',
  factory: () => inject(WINDOW).localStorage,
});

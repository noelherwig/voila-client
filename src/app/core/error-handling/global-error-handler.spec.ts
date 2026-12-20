import { GlobalErrorHandler } from './global-error-handler';

describe('GlobalErrorHandler', () => {
  it('should log unhandled errors', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const unhandledError = new Error('boom');

    new GlobalErrorHandler().handleError(unhandledError);

    expect(consoleErrorSpy).toHaveBeenCalledWith('Unhandled error', unhandledError);
  });
});

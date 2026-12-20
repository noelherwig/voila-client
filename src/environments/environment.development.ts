/**
 * The settings of the development build: `pnpm start` calls voila-server on the computer of the
 * developer. See ADR-0005.
 */
export const environment = {
  /** The origin of voila-server, without a slash at the end. */
  serverUrl: 'http://localhost:8000',
};

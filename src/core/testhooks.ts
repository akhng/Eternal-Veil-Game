/**
 * Automated-test hooks. Exposed only in development builds or when the page is opened with
 * `?e2e` (the Playwright playthrough). A normal production build exposes nothing on `window`.
 */
export const TEST_HOOKS: boolean =
  import.meta.env.DEV || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('e2e'));

export function exposeTestHook(name: string, value: unknown): void {
  if (TEST_HOOKS) (window as any)[name] = value;
}

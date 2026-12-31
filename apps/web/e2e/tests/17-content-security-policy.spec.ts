/**
 * The production CSP allows no inline scripts (docs/architecture/web-security-headers.md).
 * If a framework upgrade starts emitting one, the browser blocks it and every page
 * stops at its loading spinner. These tests name that cause directly.
 */
import { test, expect } from '@playwright/test';

const PUBLIC_PATHS = ['/', '/login', '/signup', '/privacy'];

/** Inline scripts the browser would run. JSON data blocks such as __NEXT_DATA__ are not executed. */
function executableInlineScripts(html: string): string[] {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes]) => !/\bsrc=/i.test(attributes) && !/type="application\/json"/i.test(attributes))
    .map(([, , body]) => body.slice(0, 120));
}

test.describe('Content Security Policy', () => {
  for (const path of PUBLIC_PATHS) {
    test(`${path} has no inline script and no CSP violation`, async ({ page, request }) => {
      const violations: string[] = [];
      page.on('console', (message) => {
        if (message.text().includes('Content Security Policy')) violations.push(message.text());
      });

      const response = await request.get(path);
      const csp = response.headers()['content-security-policy'];
      // Locally Playwright reuses a running `next dev`, which has a looser policy and no such script.
      test.skip(csp?.includes("'unsafe-eval'"), 'needs a production build, not next dev');
      expect(csp).toContain("script-src 'self';");
      expect(executableInlineScripts(await response.text())).toEqual([]);

      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      expect(violations).toEqual([]);
    });
  }
});

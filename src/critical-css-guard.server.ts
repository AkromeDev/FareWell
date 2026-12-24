/**
 * Build time only. This file belongs to the server bundle that prerenders the
 * pages (src/main.server.ts) and never reaches a browser.
 *
 * Why it exists: Angular 22.3 copies each page's critical CSS with beasties
 * 0.5.5. Its page scanner (beasties/runtime, scanHtml) lowercases the whole
 * page and then reads class names and ids out of the original text at the
 * positions it found in the lowercased one. "İ" (U+0130, the Turkish capital I
 * with a dot) is the one letter that grows when lowercased: it becomes "i" and
 * a combining dot. Behind the first "İ" every position is off by one, no class
 * and no id matches, and only the rules for bare tags are copied. The 35
 * Turkish pages came out with 22 to 75 % of their critical CSS and showed
 * unstyled buttons and a hero of the wrong size until the full stylesheet
 * arrived. beasties 0.5.7, the newest on 24.12.2026, has the same line.
 *
 * What it does: when a whole HTML document that holds an "İ" is lowercased,
 * the "İ" becomes a plain "i" (which is also what Turkish does), so the text
 * keeps its length. Every other string is lowercased exactly as before.
 *
 * When to remove it: once beasties counts right and Angular ships that
 * version. Take the import out of src/main.server.ts, move this file to bin/,
 * run `npm run prerender` and `npm run check:release`: its row "Critical CSS
 * of a page next to its German version" fails as long as the fault is there.
 * The steps are in docs/angular-upgrade.md.
 */
const DOTTED_CAPITAL_I = 'İ';
const nativeToLowerCase = String.prototype.toLowerCase;

String.prototype.toLowerCase = function toLowerCaseKeepingLength(this: string): string {
  const text = String(this);
  // 60 is "<": only a document, never a word or a sentence of the site's own code.
  if (text.length > 255 && text.charCodeAt(0) === 60 && text.includes(DOTTED_CAPITAL_I)) {
    return nativeToLowerCase.call(text.replaceAll(DOTTED_CAPITAL_I, 'i'));
  }
  return nativeToLowerCase.call(text);
};

export {};

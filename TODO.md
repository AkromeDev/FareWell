# TODO

Work on this repository that has an owner. Ordered by what costs most if it slips.
Started on 24.12.2026 with the move to Angular 22; how that move was made and proven is in
[`docs/angular-upgrade.md`](docs/angular-upgrade.md).

## Decisions only Joé can make

- [ ] **Joé.** Report the beasties fault to its authors (the text is ready in
      `docs/angular-upgrade.md`, *The Turkish pages*). Until it is fixed and Angular ships the
      fix, `src/critical-css-guard.server.ts` stays.
- [ ] **Joé.** `express` and `@types/express` are installed only for `src/server.ts`, a server
      that the static site on Cloudflare Pages never starts. Taking all three out removes a
      chain of packages with open audit findings. It touches the SSR setup, so it was left alone.
- [ ] **Joé.** Tests in the browser: Karma still works with Angular 22, and its own project is
      no longer developed. Angular's migration to Vitest (`migrate-karma-to-vitest`) adds
      packages, so it needs a yes.
- [ ] **Joé.** `npm audit` names 18 findings (1 critical, 12 high, 5 moderate; 93 before the
      move to Angular 22), all in the tools that build and test: Karma's socket.io chain,
      express's chain, browserslist. None is in a file a visitor loads. A lockfile refresh
      inside the pinned ranges clears those that have a fix: package updates, so a yes and
      seven days of age.

- [ ] **Joé.** Which browsers the site is built for. `.browserslistrc` pins the list the site had
      under Angular 20: Chrome and Edge from 107, Firefox from 104, Safari and iOS from 16.
      Angular 22 alone builds for Chrome, Edge and Firefox from 119 and Safari and iOS from 17,
      and says on every build that the older ones are outside its support: the scripts are still
      compiled for them, but Angular no longer tests there. Deleting the file lets them go; then
      Safari and iOS 16.0 to 16.3 cannot start the app (the prerendered page still shows, its
      menu and buttons do nothing).

## When beasties is fixed

- [ ] **Assistant.** Take the guard out: remove the import from `src/main.server.ts`, move
      `src/critical-css-guard.server.ts` to `bin/`, `npm run prerender`, `npm run check:release`.
      The row *Critical CSS of a page next to its German version* fails as long as the fault
      is there.

## Deprecated in Angular 22 and still used here

Each line says what it takes. None of them breaks today; each will at a later major version.

- [ ] **Assistant.** `*ngIf` (15 lines in 9 files), `*ngFor` (16 lines in 8 files) and `ngSwitch`
      (4 lines in 1 file), deprecated since Angular 20; 66 files already use `@if` and `@for`.
      Run `ng generate @angular/core:control-flow`, read the diff, and prove it with both
      check tools: the markup row must stay the same. Then narrow the `CommonModule` imports
      (28 files).
- [ ] **Assistant.** `withFetch()` in `src/main.ts` and `src/app/app.config.server.ts`: fetch is
      the default backend since Angular 22. Delete the two calls, run both check tools.
- [ ] **Assistant.** `@angular/platform-browser-dynamic`, used only by `src/test.ts`
      (`BrowserDynamicTestingModule`, `platformBrowserDynamicTesting`). Use `BrowserTestingModule`
      and `platformBrowserTesting` from `@angular/platform-browser/testing`; the package then
      leaves `package.json`.
- [ ] **Assistant.** `RouterTestingModule` in `src/app/app.component.spec.ts`: `provideRouter([])`.

## Left as it was on purpose, to look at one by one

- [ ] **Assistant.** zone.js. Angular 21 and later run without it by default; the site keeps it
      through `provideZoneChangeDetection()` in `src/main.ts`, `src/app/app.config.server.ts`
      and `src/test.ts`. Going without means checking each of the 114 components the migration
      marked `ChangeDetectionStrategy.Eager`, then dropping the package (12 KB compressed on
      every page).
- [ ] **Assistant.** The router's `paramsInheritanceStrategy` is pinned to `'emptyOnly'`, the
      behaviour up to Angular 21. Try the new default `'always'` with `npm run check:browser`.
- [ ] **Assistant.** Two template checks of Angular 22 are switched off in `tsconfig.app.json`
      and `tsconfig.spec.json` (`nullishCoalescingNotNullable`, `optionalChainNotNullable`).
      Switch them on and tidy the templates the compiler names (`title?.trim()` in
      `title.component.html` is one).
- [ ] **Assistant.** `"skipLibCheck": true` in `tsconfig.json`, because the types of
      `@supabase/auth-js` clash with TypeScript 6. Try without it after the next Supabase update.
- [ ] **Assistant.** `ng test --code-coverage` needs `istanbul-lib-instrument` since Angular 22
      (migration `add-istanbul-instrumenter`). Not added: a new package, and nothing here
      measures coverage.

## What the check tools found on the way

All of it was there before Angular 22.

- [ ] **Assistant.** `npm run check:release` is not run by the build yet. Without a baseline it
      fails today on the three points below, so they come first; then it can follow
      `npm run prerender` in the build command.
- [ ] **Joé.** Eight pages name more than 200 KB of compressed JavaScript (the freelancer road
      in four languages), and `/uk/faq` is 40.6 KB of HTML against a budget of 40.
- [ ] **Joé.** `/mojoclipboard-support` links to `#TODO-spendenlink` in all four languages: the
      donation link was never filled in.
- [ ] **Assistant.** `/zeit` and `/party4friends` put a block inside a paragraph
      (`app-paragraph` around a `section` or a `ul`). A browser splits it into an empty
      paragraph before and after.
- [ ] **Assistant.** The card row of the home page (`.rail-track`, scroll snap) jumps 51 px to
      its first card when the window is resized. Seen once in five runs of the browser check.
- [ ] **Assistant.** `_headers` names `browsing-topics` in its Permissions-Policy; Chrome warns
      on every page that it does not know the feature.
- [ ] **Assistant.** One unit test is red on `main` since 22.11.2026 (`LippenPromotionComponent`,
      the price); the pull request that ends the Lips Special removes it. The tests also ask for
      `assets/images/massages/tm massaging.jpg`, which does not exist.

# Moving to a new Angular version, proven page by page

How farewell.salon went from Angular 20.3 to 22.3 on 24.12.2026, written as the recipe for the
next version and for the two sister sites. The rule behind it: a new Angular version changes
nothing a client, a search engine or an AI reader gets, and the two check tools prove it.

## 1. Keep the "before"

Build what is live, in a worktree of `origin/main`, with the Node version it is built with:

```bash
npm ci --ignore-scripts
CI=true npm run prerender          # CI=true: no build cache, so two builds can be compared
cp -R dist/farewell/browser <a folder outside the repository>/baseline
```

Then build the same commit a second time and compare the two with both tools. They must say
0 failed. What still differs between two builds of one commit is the noise the tools have to
ignore, and nothing else may be ignored.

## 2. The two tools

```bash
npm run check:release -- --baseline <baseline> --details      # the files, all pages, under a minute
npm run check:browser -- --baseline <baseline> --pages main   # a real browser, 21 pages, 5 min
npm run check:browser -- --baseline <baseline> --pages all --walk   # every page, and a click through the menu, 50 min
```

`tools/check-release.mjs` compares the prerendered files: text, head, JSON-LD, markup, inline
scripts, links, the hand-kept files byte for byte, the sealed pages, sizes. `tools/check-browser.mjs`
opens both builds in a headless Chrome for Testing at 1280 and 390 px and compares what is on
the screen after Angular has started: text, layout, pixels, console, requests, hosts asked
before and after consent. Both are plain Node with no package; each file's first lines say
exactly what it compares and what it leaves out. Prove a tool before trusting it: a copy of
the baseline with a few changes planted by hand must fail.

## 3. Packages, under the freeze

1. Write the list (package, from, to, age, what comes in and goes out) and get Joé's yes.
2. Resolve the lockfile only, all Angular packages in one command, nothing younger than seven
   days: `npm install --package-lock-only --ignore-scripts --save-exact --before=<date> <packages>`.
   Use the npm of the new Node (npm 11): npm 10 left 20 stale entries behind.
3. `npm ci --ignore-scripts`, then `npm run age`.

Step A on this site took out two unused packages first (`@angular-devkit/build-angular`,
`@angular/animations`): 1,064 installed packages became 694 with no version changed, and the
build was byte for byte the same. Angular 22 ends at 652.

## 4. One major version at a time, one commit each

After each step: `npm run prerender`, both tools, `ng test`. The steps here were: unused
packages out, Node 24 (`.nvmrc`), Angular 21, Angular 22 with TypeScript 6.

Do not let `ng update` run everything at once. Install the packages as above, then run each
migration by name and read its diff:

```bash
# the names: node_modules/@angular/core/schematics/migrations.json
#        and node_modules/@schematics/angular/migrations/migration-collection.json
NG_CLI_ANALYTICS=false CI=true npx ng update @angular/core --migrate-only --name <name> --allow-dirty
NG_CLI_ANALYTICS=false CI=true npx ng update @angular/cli  --migrate-only --name <name> --allow-dirty
```

What each migration did here, and which were left out, is in the two step commits
(`Step B`, `Step C`). The ones that matter:

| Version | Angular changes | What keeps the site as it was |
|---|---|---|
| 21 | zone.js change detection is no longer on by itself | `provideZoneChangeDetection()` in `src/main.ts` and `src/app/app.config.server.ts`; the migration misses `src/test.ts`, where it is added by hand |
| 22 | components are OnPush by default | the migration writes `ChangeDetectionStrategy.Eager` into every component that named none (114) |
| 22 | the router's `paramsInheritanceStrategy` becomes `'always'` | pinned to `'emptyOnly'` in `app-routing.module.ts` |
| 22 | the build compiles for newer browsers only (Safari and iOS from 17, the others from 119) | `.browserslistrc` with the list of Angular 20; without it the scripts hold class static blocks, which Safari 16.0 to 16.3 cannot read |
| 22 | TypeScript 6 refuses `baseUrl` | `"paths": { "src/*": ["./src/*"] }` in `tsconfig.json` |
| 22 | TypeScript 6 and the types of `@supabase/auth-js` clash | `"skipLibCheck": true` |

## 5. What Angular 22 writes differently, and is not a finding

The check tools know these and report them in rows of their own:

- bundle names with a hash of letters in both cases, `-` and `_`;
- the full stylesheet is switched on by a data attribute and one fixed script at the end of the
  page, where an `onload` attribute did it before;
- fewer preload links: 812 over all pages where there were 2,622. The start bundle is 2 files
  where it was 12, and a page's own part is now preloaded too;
- `<path></path>` for `<path/>`, `@charset "UTF-8";` in the critical CSS, neighbouring media
  queries merged;
- a paragraph around a block is written as the template has it, no longer split.

## 6. The Turkish pages: a fault the harness found

Angular 22.3 copies a page's critical CSS with beasties 0.5.5, and its page scanner loses all
class and id rules on a page that holds an "İ" (U+0130): every Turkish page.
`src/critical-css-guard.server.ts` works around it at build time and explains itself; `TODO.md`
says how it leaves. The report for the authors (Joé sends it):

> **`beasties/runtime` `scanHtml` drops class and id rules when the HTML contains "İ" (U+0130).**
> `scanHtml` computes `const lower = html.toLowerCase()` and then reads tag, class and id
> names from `html` at offsets found in `lower`. `"İ".toLowerCase()` is two UTF-16 units
> (`i` + U+0307), so after the first "İ" all offsets are shifted and only tag selectors match.
> Reproduction with 0.5.5 and 0.5.7: compile `.a{color:red}div{margin:0}`, then process
> `<html><head><title>İ</title></head><body><div class="a">x</div></body></html>`: only
> `div{margin:0}` is inlined; with `<title>I</title>` both rules are. A lowercase that keeps
> the length (ASCII only) fixes it. Seen through `@angular/ssr` 22.3.2 on Turkish pages.

## 7. Before the pull request is ready

- `npx ng test --watch=false --browsers=ChromeHeadlessNoKeychain` (set `CHROME_BIN` to a Chrome
  for Testing so no window opens and the keychain is never asked);
- `--pages all --walk` of the browser check, and a look at a few of its pictures in German and
  English, at desktop and at phone width;
- what the scripts are compiled for: count a few newer constructs in the bundles of both builds
  (`static{` was 0 before and 292 after, until the browser list was pinned);
- Cloudflare's preview of the branch is green: it builds with the Node version of `.nvmrc`.
- What the new version deprecates and the site still uses goes into `TODO.md` with what it takes.

## 8. For the sister sites

The same order works: baseline, tools proven on a planted change, packages under the freeze,
one major per commit, migrations by name. Copy the two tools and adjust what is the site's own
in them (the list of main pages, the language prefixes, the budgets, the files compared byte
for byte). A site with pages in Turkish needs the guard of section 6 as long as the fault lasts.

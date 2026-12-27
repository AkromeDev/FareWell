#!/usr/bin/env node
/**
 * check-release: is a new build of farewell.salon still the same site?
 *
 * Reads two prerendered builds, a baseline (what is live) and a candidate
 * (what would go live), and compares them page by page. Made for a change
 * that must not change the site, such as a new Angular version, and useful
 * for any other change: it shows exactly which pages say something else.
 *
 *   node tools/check-release.mjs --baseline <folder> [--candidate dist/farewell/browser]
 *   node tools/check-release.mjs                      only the checks that need no baseline
 *
 *   --details [n|all]   list what differs, n lines per check (default 12)
 *   --page <route>      everything that differs on one page, e.g. --page /price
 *   --meant <ids>       comma list of row ids whose difference is intended; they are
 *                       shown as "meant" and do not fail the run (e.g. --meant text,sitemap.xml)
 *   --json <file>       write the table and the details as JSON
 *   --keychain          also open each sealed page with its real password
 *                       (runs tools/seal-intern.mjs --check, which reads the macOS Keychain)
 *
 * A folder is the published one: dist/farewell/browser after `npm run prerender`.
 * To keep a baseline, copy that folder somewhere outside the repository.
 * How to build one from origin/main: docs/angular-upgrade.md.
 *
 * What is compared, per page:
 *   - the visible text, in the language of the page (the inactive language of a
 *     paired <span class="lang de|en"> is left out, by the same rule as the CSS);
 *   - title, description, robots, canonical, hreflang, Open Graph and Twitter tags;
 *   - every JSON-LD block: it parses, and it says the same;
 *   - the markup itself, tag by tag, after the noise below is taken out;
 *   - the inline scripts (consent, Google tag, Tag Manager, Meta Pixel) and every
 *     address of another host the page names;
 *   - every internal link, fragment and asset: it leads to a built file or a redirect;
 *   - the compressed size of the JavaScript it names (its scripts and preloads;
 *     Angular lists ten preloads at most, so what a browser really fetches is
 *     counted by check-browser), of its CSS files and of its HTML, against the
 *     budgets (200 KB JavaScript, 40 KB HTML);
 *   - the critical CSS the build copied into it: no rule or value may change on a
 *     page whose markup did not, and a page in English, Ukrainian or Turkish gets
 *     as much of it as the same page in German.
 * And once per build:
 *   - sitemap.xml, robots.txt, llms.txt, _headers, _redirects, security.txt and
 *     every other file that is not a hashed bundle: byte for byte;
 *   - the security headers in _headers;
 *   - the sealed pages under /intern/: still noindex, the sealed file is the
 *     committed one, and it does not open with a wrong password;
 *   - every address of another host named in any script of the build.
 *
 * Noise that is taken out before markup is compared, because it carries no
 * meaning for a reader, a search engine or a screen reader:
 *   - Angular's own attributes: ng-version, ng-server-context, _ngcontent-*,
 *     _nghost-*, ngh, ng-reflect-*, and data-beasties-container;
 *   - the numbers in Angular's style scopes (_ngcontent-ng-c123 in inline CSS);
 *   - the content hash in bundle names (main-ABC123.js, chunk-…, styles-….css);
 *   - the order of attributes in a tag, the order of class names, spaces inside
 *     a style attribute, and white space between tags;
 *   - comments (Angular's empty <!----> anchors and the notes of index.html);
 *     text that such a comment splits in two is read as one text;
 *   - two ways to write one tree: inside an svg "<path/>" and "<path></path>",
 *     and a paragraph that holds a block ("<p><section>…</section></p>"), which
 *     a browser reads as "<p></p><section>…</section><p></p>".
 * Text is never normalised beyond white space: a changed letter always shows.
 * The plumbing of the build is kept out of the markup row and has rows of its
 * own, each with what changed:
 *   - inline CSS (the critical CSS the build copies into each page): white
 *     space, an @charset line and the seam between neighbouring media queries
 *     are a note, a rule or a value that changed on an unchanged page fails;
 *   - how a page switches its full stylesheet on (an onload attribute up to
 *     Angular 21, a data attribute and one fixed script from Angular 22);
 *   - which script files a page preloads (link rel="modulepreload").
 *
 * Exit code 1 when a row fails. Node standard library only.
 */
import { execFileSync } from 'node:child_process';
import { createHash, webcrypto } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const BASE = join(import.meta.dirname, '..');
const ORIGIN = 'https://farewell.salon';
const JS_BUDGET = 200 * 1024;
const HTML_BUDGET = 40 * 1024;

// ---------------------------------------------------------------- arguments

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback = null) => {
  const i = argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const value = argv[i + 1];
  return value === undefined || value.startsWith('--') ? true : value;
};

const candidateDir = opt('candidate', join(BASE, 'dist', 'farewell', 'browser'));
const baselineDir = opt('baseline');
const detailsOpt = opt('details');
const DETAILS = detailsOpt === null ? 0 : detailsOpt === true ? 12 : detailsOpt === 'all' ? Infinity : Number(detailsOpt);
const onePage = opt('page');
const meant = new Set(String(opt('meant', '') || '').split(',').map((s) => s.trim()).filter(Boolean));
const jsonOut = opt('json');

for (const [label, dir] of [['candidate', candidateDir], ['baseline', baselineDir]]) {
  if (dir === null) continue;
  if (dir === true || !existsSync(join(dir, 'index.html'))) {
    console.error(`check-release: no prerendered build at the ${label} folder ${dir === true ? '(no folder given)' : dir}`);
    process.exit(2);
  }
}

// ---------------------------------------------------------------- small helpers

const sha = (data) => createHash('sha256').update(data).digest('hex');
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const NAMED = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', shy: '\u00ad', ndash: '\u2013', mdash: '\u2014',
  hellip: '\u2026', euro: '\u20ac', copy: '\u00a9', reg: '\u00ae', trade: '\u2122', laquo: '\u00ab', raquo: '\u00bb',
  bdquo: '\u201e', ldquo: '\u201c', rdquo: '\u201d', lsquo: '\u2018', rsquo: '\u2019', sbquo: '\u201a', times: '\u00d7',
  middot: '\u00b7', bull: '\u2022', deg: '\u00b0', rarr: '\u2192', larr: '\u2190', auml: 'ä', ouml: 'ö', uuml: 'ü',
  Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç',
};
const decode = (s) =>
  s.includes('&')
    ? s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (all, code) => {
        if (code[0] === '#') {
          const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
          return Number.isFinite(n) ? String.fromCodePoint(n) : all;
        }
        return NAMED[code] ?? all;
      })
    : s;

/** Runs of ordinary white space become one space. A no-break space stays what it is. */
const squash = (s) => s.replace(/[ \t\n\r\f\v]+/g, ' ').trim();

// ---------------------------------------------------------------- HTML tokens

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);
const FOREIGN = new Set(['svg', 'math']);
const isSpace = (c) => c === 32 || c === 10 || c === 9 || c === 13 || c === 12;

/**
 * A small tokenizer for the HTML Angular writes: tags with quoted attributes, comments, raw script and style.
 * Inside an svg or math element "<path/>" and "<path></path>" are the same element (Angular 22 writes the
 * second form where Angular 20 wrote the first), so both come out as an opening and a closing tag.
 */
function tokenize(html) {
  const out = [];
  const n = html.length;
  let i = 0;
  let foreign = 0; // depth inside svg or math
  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      out.push({ t: 'text', v: html.slice(i) });
      break;
    }
    if (lt > i) out.push({ t: 'text', v: html.slice(i, lt) });
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      out.push({ t: 'comment', v: html.slice(lt + 4, end === -1 ? n : end) });
      i = end === -1 ? n : end + 3;
      continue;
    }
    const next = html.charCodeAt(lt + 1);
    if (next === 33 || next === 63) {
      const end = html.indexOf('>', lt);
      out.push({ t: 'doctype', v: html.slice(lt, end === -1 ? n : end + 1) });
      i = end === -1 ? n : end + 1;
      continue;
    }
    const closing = next === 47;
    let j = lt + (closing ? 2 : 1);
    const nameStart = j;
    while (j < n && !isSpace(html.charCodeAt(j)) && html[j] !== '>' && html[j] !== '/') j++;
    const name = html.slice(nameStart, j).toLowerCase();
    if (!/^[a-z][a-z0-9:-]*$/.test(name)) {
      out.push({ t: 'text', v: '<' });
      i = lt + 1;
      continue;
    }
    const attrs = [];
    let selfClosing = false;
    for (;;) {
      while (j < n && isSpace(html.charCodeAt(j))) j++;
      if (j >= n) break;
      if (html[j] === '>') {
        j++;
        break;
      }
      if (html[j] === '/') {
        selfClosing = html[j + 1] === '>';
        j++;
        continue;
      }
      const start = j;
      while (j < n && !isSpace(html.charCodeAt(j)) && html[j] !== '=' && html[j] !== '>' && !(html[j] === '/' && html[j + 1] === '>')) j++;
      const attrName = html.slice(start, j).toLowerCase();
      while (j < n && isSpace(html.charCodeAt(j))) j++;
      let value = '';
      if (html[j] === '=') {
        j++;
        while (j < n && isSpace(html.charCodeAt(j))) j++;
        const quote = html[j];
        if (quote === '"' || quote === "'") {
          const end = html.indexOf(quote, j + 1);
          value = html.slice(j + 1, end === -1 ? n : end);
          j = end === -1 ? n : end + 1;
        } else {
          const startValue = j;
          while (j < n && !isSpace(html.charCodeAt(j)) && html[j] !== '>') j++;
          value = html.slice(startValue, j);
        }
      }
      if (attrName) attrs.push([attrName, decode(value)]);
    }
    if (closing) {
      if (FOREIGN.has(name) && foreign > 0) foreign--;
      out.push({ t: 'close', name });
      i = j;
      continue;
    }
    out.push({ t: 'open', name, attrs });
    i = j;
    if (selfClosing && (foreign > 0 || FOREIGN.has(name))) {
      out.push({ t: 'close', name });
      continue;
    }
    if (FOREIGN.has(name)) foreign++;
    if (RAW.has(name)) {
      const re = new RegExp(`</${name}\\s*>`, 'gi');
      re.lastIndex = i;
      const m = re.exec(html);
      const end = m ? m.index : n;
      out.push({ t: 'raw', name, v: html.slice(i, end) });
      i = end;
    }
  }
  return out;
}

/**
 * A paragraph cannot hold a block. A browser reading "<p><section>…</section></p>" ends the
 * paragraph where the section starts, and the "</p>" left over makes an empty paragraph: the
 * same tree as "<p></p><section>…</section><p></p>". Angular 20 wrote the second form (its
 * build read the page and wrote it again), Angular 22 writes the first, as the template has
 * it. Both are brought to the form the browser builds, for a paragraph that is the direct
 * parent; any other nesting is left alone and compared as written.
 */
const ENDS_PARAGRAPH = new Set(['address', 'article', 'aside', 'blockquote', 'center', 'details', 'dialog', 'dir', 'div', 'dl', 'fieldset', 'figcaption',
  'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'main', 'menu', 'nav', 'ol', 'p', 'pre', 'search', 'section',
  'summary', 'table', 'ul']);
function asTheBrowserNests(tokens) {
  const out = [];
  const open = [];
  for (const token of tokens) {
    if (token.t === 'open') {
      if (ENDS_PARAGRAPH.has(token.name) && open[open.length - 1] === 'p') {
        out.push({ t: 'close', name: 'p' });
        open.pop();
      }
      if (!VOID.has(token.name)) open.push(token.name);
    } else if (token.t === 'close') {
      const at = open.lastIndexOf(token.name);
      if (at >= 0) open.splice(at);
      else if (token.name === 'p') out.push({ t: 'open', name: 'p', attrs: [] });
    }
    out.push(token);
  }
  return out;
}

// ---------------------------------------------------------------- noise

const NOISE_ATTR = [/^_ngcontent-/, /^_nghost-/, /^ng-version$/, /^ng-server-context$/, /^ngh$/, /^ng-reflect-/, /^data-beasties-container$/];
// Angular 20 and 21 write the hash in capitals and digits, Angular 22 in base64url (a to z, A to Z, digits, - and _).
const HASHED = /\b(main|polyfills|chunk|styles|scripts)-[A-Za-z0-9_-]{8}\.(js|css)\b/g;
const isHashedBundle = (rel) => /^(main|polyfills|chunk|styles|scripts)-[A-Za-z0-9_-]{8}\.(js|css)$/.test(rel);

// The plumbing of the build: how a page switches its full stylesheet on. Up to Angular 21 an
// onload attribute on the link, from Angular 22 a data attribute and this one script at the end
// of the page. Only these exact texts are recognised; anything else stays an inline script.
const STYLE_SWITCH_ONLOAD = "this.media='all'";
const STYLE_SWITCH_SCRIPT = "document.querySelectorAll('link[data-beasties-media]').forEach(function(l){l.media=l.getAttribute('data-beasties-media');l.removeAttribute('data-beasties-media')})";

/**
 * A style sheet text with everything taken out that changes no rule: white space, an @charset
 * line (it means nothing inside a style element) and the seam between two neighbouring blocks
 * of the same at-rule (@media (x){a}@media (x){b} is @media (x){a b}).
 */
function cssCore(css) {
  const text = css.replace(/\s+/g, '');
  const parse = (from, depth) => {
    const out = [];
    let i = from;
    let start = from;
    while (i < text.length) {
      const c = text[i];
      if (c === '"' || c === "'") {
        i++;
        while (i < text.length && text[i] !== c) i += text[i] === '\\' ? 2 : 1;
        i++;
      } else if (c === ';' && text[start] === '@') {
        const statement = text.slice(start, i + 1);
        if (!/^@charset/i.test(statement)) out.push({ prelude: statement, body: null });
        i++;
        start = i;
      } else if (c === '{') {
        const prelude = text.slice(start, i);
        if (/^@(media|supports|layer|container|document)/i.test(prelude)) {
          const inner = parse(i + 1, depth + 1);
          out.push({ prelude, body: inner.out });
          i = inner.end + 1;
        } else {
          let level = 1;
          let j = i + 1;
          while (j < text.length && level > 0) {
            if (text[j] === '{') level++;
            else if (text[j] === '}') level--;
            j++;
          }
          out.push({ prelude, body: text.slice(i + 1, j - 1) });
          i = j;
        }
        start = i;
      } else if (c === '}' && depth > 0) {
        return { out, end: i };
      } else i++;
    }
    return { out, end: i };
  };
  const write = (rules) => {
    const merged = [];
    for (const rule of rules) {
      const before = merged[merged.length - 1];
      if (before && Array.isArray(rule.body) && Array.isArray(before.body) && before.prelude === rule.prelude) before.body = [...before.body, ...rule.body];
      else merged.push({ ...rule });
    }
    return merged.map((r) => (r.body === null ? r.prelude : `${r.prelude}{${Array.isArray(r.body) ? write(r.body) : r.body.replace(/;$/, '')}}`)).join('');
  };
  return write(parse(0, 0).out);
}

function normaliseValue(name, value) {
  let v = value.replace(HASHED, '$1-HASH.$2');
  if (name === 'class') return v.split(/\s+/).filter(Boolean).sort().join(' ');
  if (name === 'style') return v.replace(/\s*([:;,])\s*/g, '$1').replace(/;+$/, '').trim();
  return v;
}

const normaliseCss = (css) =>
  squash(css.replace(/\/\*[\s\S]*?\*\//g, ''))
    .replace(/_ng(content|host)-ng-c\d+/g, '_ng$1-ng-cN')
    .replace(HASHED, '$1-HASH.$2');

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map((k) => [k, sortKeys(value[k])]));
  return value;
}

// ---------------------------------------------------------------- one page

const BLOCK = new Set([
  'address', 'article', 'aside', 'blockquote', 'br', 'dd', 'details', 'dialog', 'div', 'dl', 'dt', 'fieldset', 'figcaption',
  'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'li', 'main', 'nav', 'ol', 'option', 'p',
  'pre', 'section', 'summary', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'ul',
]);
const TEXT_ATTRS = new Set(['alt', 'title', 'aria-label', 'placeholder', 'aria-description']);
const BREAK = '\u0001';

/** The inactive language of a paired span, by the rule of the inline CSS in index.html. */
function hiddenByLanguage(pageLang, classes, i18n) {
  if (!classes.includes('lang')) return false;
  const de = classes.includes('de');
  const en = classes.includes('en');
  if (pageLang === 'de') return en;
  if (pageLang === 'en') return de;
  if (pageLang === 'uk' || pageLang === 'tr') return (de && i18n !== 'ok') || (en && i18n !== 'fallback');
  return false;
}

const routeOf = (root, file) => {
  const rel = relative(root, file).split('\\').join('/').replace(/\.html$/, '');
  return rel === 'index' ? '/' : `/${rel}`;
};

const languageOf = (route) => {
  const first = route.split('/')[1];
  return ['en', 'uk', 'tr'].includes(first) ? first : 'de';
};

function readPage(root, file) {
  const html = readFileSync(file, 'utf8');
  const tokens = asTheBrowserNests(tokenize(html));
  const page = {
    route: routeOf(root, file),
    htmlGz: gzipSync(html, { level: 9 }).length,
    lang: null,
    dataLang: null,
    title: '',
    meta: {},
    canonical: null,
    alternates: [],
    jsonld: [],
    jsonldErrors: [],
    inlineScripts: [],
    inlineCss: [],
    criticalCss: 0, // characters of the build tool's critical CSS (the style blocks that are not a component's)
    refs: [],
    ids: new Set(),
    text: '',
    attrTexts: [],
    sig: [],
    scripts: new Set(),
    styles: new Set(),
    preloads: 0,
    styleSwitch: 'none',
    external: new Set(),
    redirect: false,
  };

  const htmlTag = tokens.find((t) => t.t === 'open' && t.name === 'html');
  const get = (attrs, name) => attrs.find((a) => a[0] === name)?.[1] ?? null;
  if (htmlTag) {
    page.lang = get(htmlTag.attrs, 'lang');
    page.dataLang = get(htmlTag.attrs, 'data-lang') ?? page.lang;
  }

  const stack = [];
  let hidden = 0; // depth inside an element whose text a reader does not get
  let inHead = false;
  let inTitle = false;
  let buffer = '';
  let last = null;

  const addRef = (kind, value, tag) => {
    if (value === null || value === undefined) return;
    const v = value.trim();
    if (v) page.refs.push({ kind, value: v, tag });
  };

  // Text that a comment splits in two (Angular's <!----> anchors) is one text for a reader.
  let skipClose = null; // the end tag of a plumbing element that is left out of the markup
  let pendingText = '';
  const flushText = () => {
    const squashed = squash(pendingText);
    if (squashed) page.sig.push(`"${squashed}"`);
    pendingText = '';
  };

  for (const token of tokens) {
    if (token.t === 'comment' || token.t === 'doctype') continue;

    if (token.t === 'text') {
      const text = decode(token.v);
      pendingText += text;
      if (inTitle) page.title += text;
      if (!inHead && hidden === 0) buffer += text.replace(/[\n\r\t\f\v]/g, ' ');
      continue;
    }
    flushText();

    if (token.t === 'raw') {
      const type = last && last.name === 'script' ? get(last.attrs, 'type') : null;
      if (token.name === 'style') {
        page.inlineCss.push(normaliseCss(token.v));
        if (last && last.name === 'style' && get(last.attrs, 'ng-app-id') === null) page.criticalCss += token.v.replace(/\s+/g, '').length;
        page.sig.push('#style');
        for (const m of token.v.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) addRef('css url', m[1], 'style');
      } else if (type === 'application/ld+json') {
        try {
          const canonical = JSON.stringify(sortKeys(JSON.parse(token.v)));
          page.jsonld.push(canonical);
          page.sig.push(`#json-ld ${sha(canonical).slice(0, 12)}`);
        } catch (error) {
          page.jsonldErrors.push(error.message);
          page.sig.push('#json-ld that does not parse');
        }
      } else if (token.v.trim() === STYLE_SWITCH_SCRIPT && page.sig[page.sig.length - 1] === '<script>') {
        page.sig.pop();
        skipClose = 'script';
        page.styleSwitch = 'a data attribute and one script at the end of the page';
      } else if (squash(token.v)) {
        const body = squash(token.v).replace(HASHED, '$1-HASH.$2');
        page.inlineScripts.push(body);
        page.sig.push(`#script ${sha(body).slice(0, 12)}`);
        for (const m of body.matchAll(/https?:\/\/[a-z0-9.-]+/gi)) page.external.add(m[0].toLowerCase());
      }
      continue;
    }

    if (token.t === 'close') {
      if (skipClose === token.name) {
        skipClose = null;
        continue;
      }
      if (token.name === 'head') inHead = false;
      if (token.name === 'title') inTitle = false;
      page.sig.push(`</${token.name}>`);
      if (BLOCK.has(token.name)) buffer += BREAK;
      // Close up to the matching element; a stray end tag closes nothing.
      const at = stack.map((s) => s.name).lastIndexOf(token.name);
      if (at >= 0) {
        for (const closed of stack.splice(at)) if (closed.hides) hidden--;
      }
      continue;
    }

    // An opening tag.
    last = token;
    const { name, attrs } = token;
    const a = (n) => get(attrs, n);
    if (name === 'head') inHead = true;
    if (name === 'title') inTitle = true;
    if (BLOCK.has(name)) buffer += BREAK;

    const linkRel = name === 'link' ? (a('rel') ?? '').toLowerCase() : '';
    const plumbing = [];
    if (linkRel === 'stylesheet') {
      if (a('onload') === STYLE_SWITCH_ONLOAD) {
        plumbing.push('onload');
        page.styleSwitch = 'an onload attribute on the link';
      }
      if (a('data-beasties-media') !== null) plumbing.push('data-beasties-media');
    }
    const kept = attrs
      .filter(([n]) => !NOISE_ATTR.some((re) => re.test(n)) && !plumbing.includes(n))
      .map(([n, v]) => [n, normaliseValue(n, v)])
      .sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
    // Which script files a page preloads is the build's cut of the bundles: counted in its own row.
    if (linkRel === 'modulepreload') page.preloads++;
    else page.sig.push(`<${name}${kept.map(([n, v]) => (v === '' ? ` ${n}` : ` ${n}="${v}"`)).join('')}>`);

    const id = a('id');
    if (id) page.ids.add(id);
    if (name === 'a' && a('name')) page.ids.add(a('name'));

    const classes = (a('class') ?? '').split(/\s+/).filter(Boolean);
    const hides =
      name === 'template' ||
      hiddenByLanguage(page.dataLang, classes, a('data-i18n'));
    if (!VOID.has(name)) {
      stack.push({ name, hides });
      if (hides) hidden++;
    }

    if (!inHead && hidden === 0) {
      for (const [n, v] of attrs) if (TEXT_ATTRS.has(n) && squash(v)) page.attrTexts.push(`${n}: ${squash(v)}`);
    }

    // Head facts.
    if (name === 'meta') {
      const key = a('name') ?? a('property') ?? (a('http-equiv') ? `http-equiv:${a('http-equiv')}` : null);
      if (key) (page.meta[key.toLowerCase()] ??= []).push(a('content') ?? '');
      if ((a('http-equiv') ?? '').toLowerCase() === 'refresh') {
        page.redirect = true;
        const m = /url=(.*)$/i.exec(a('content') ?? '');
        if (m) addRef('redirect', m[1], 'meta');
      }
      const property = (a('property') ?? a('name') ?? '').toLowerCase();
      if (['og:image', 'og:url', 'twitter:image'].includes(property)) addRef(property, a('content'), 'meta');
    }
    if (name === 'link') {
      const rel = (a('rel') ?? '').toLowerCase();
      const href = a('href');
      if (rel === 'canonical') page.canonical = href;
      else if (rel === 'alternate' && a('hreflang')) page.alternates.push(`${a('hreflang')} ${href}`);
      else addRef(`link ${rel}`, href, 'link');
      if (rel === 'stylesheet' && href) page.styles.add(href);
      if (rel === 'modulepreload' && href) page.scripts.add(href);
      for (const part of (a('imagesrcset') ?? '').split(',')) addRef('link imagesrcset', part.trim().split(/\s+/)[0], 'link');
    }
    if (name === 'script' && a('src')) {
      page.scripts.add(a('src'));
      addRef('script', a('src'), 'script');
    }
    if (name === 'a' || name === 'area') addRef('a', a('href'), name);
    if (['img', 'source', 'iframe', 'video', 'audio', 'embed', 'track', 'input'].includes(name)) {
      addRef(name, a('src'), name);
      for (const part of (a('srcset') ?? '').split(',')) addRef(`${name} srcset`, part.trim().split(/\s+/)[0], name);
      addRef(`${name} poster`, a('poster'), name);
    }
    if (name === 'object') addRef('object', a('data'), name);
    if (name === 'use' || name === 'image') addRef(name, a('href') ?? a('xlink:href'), name);
    if (name === 'form' && a('action')) addRef('form', a('action'), name);
  }

  flushText();
  page.title = squash(page.title);
  page.text = buffer
    .split(BREAK)
    .map((line) => line.replace(/ +/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
  page.alternates.sort();
  if (/<title>Redirecting<\/title>/.test(html)) page.redirect = true;

  for (const ref of page.refs) {
    const m = /^(?:https?:)?\/\/([a-z0-9.-]+)/i.exec(ref.value);
    if (m && !ref.value.startsWith(ORIGIN) && ref.kind !== 'a') page.external.add(`https://${m[1].toLowerCase()}`);
  }
  return page;
}

// ---------------------------------------------------------------- one build

function readRedirects(root) {
  const file = join(root, '_redirects');
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/)[0])
    .filter((from) => from.startsWith('/'))
    .map((from) => new RegExp(`^${from.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:[A-Za-z_]\w*/g, '[^/]+')}/?$`));
}

function readBuild(root) {
  const files = walk(root);
  const rel = (f) => relative(root, f).split('\\').join('/');
  const build = {
    root,
    files: new Map(files.map((f) => [rel(f), f])),
    pages: new Map(),
    redirects: readRedirects(root),
    gz: new Map(),
    bytes: new Map(),
  };
  for (const f of files.filter((x) => x.endsWith('.html')).sort()) {
    const page = readPage(root, f);
    build.pages.set(page.route, page);
  }
  return build;
}

/** A file of a build, read once: the disk is the slow part of this tool. */
function bytesOf(build, relPath) {
  if (!build.bytes.has(relPath)) build.bytes.set(relPath, readFileSync(build.files.get(relPath)));
  return build.bytes.get(relPath);
}

function gzOf(build, relPath) {
  if (!build.gz.has(relPath)) build.gz.set(relPath, build.files.has(relPath) ? gzipSync(bytesOf(build, relPath), { level: 9 }).length : 0);
  return build.gz.get(relPath);
}

const scriptsOf = (build) => [...build.files.keys()].filter((rel) => rel.endsWith('.js'));

/** The built file a path of this site leads to, or null. <base href="/">: every relative address starts at the root. */
function resolve(build, target) {
  let path = target.split(/[?#]/)[0];
  try {
    path = decodeURIComponent(path);
  } catch {
    /* keep the raw path */
  }
  path = path.replace(/^\/+/, '').replace(/\/+$/, '');
  if (path === '') return 'index.html';
  for (const candidate of [path, `${path}.html`, `${path}/index.html`]) if (build.files.has(candidate)) return candidate;
  return null;
}

const isSpecial = (v) => /^(mailto:|tel:|sms:|data:|blob:|javascript:|whatsapp:|about:)/i.test(v);
const isExternal = (v) => (/^(https?:)?\/\//i.test(v) && !v.startsWith(`${ORIGIN}/`) && v !== ORIGIN);

/** Links, assets and fragments of a page that lead nowhere in its own build. */
function brokenOn(build, page) {
  const broken = [];
  for (const ref of page.refs) {
    let v = ref.value;
    if (isSpecial(v) || isExternal(v)) continue;
    if (v.startsWith(ORIGIN)) v = v.slice(ORIGIN.length) || '/';
    if (v.startsWith('#')) {
      if (v.length > 1 && ref.kind === 'a' && !page.ids.has(decodeURIComponentSafe(v.slice(1)))) broken.push(`fragment ${v} has no target on the page`);
      continue;
    }
    const pathOnly = `/${v.split(/[?#]/)[0].replace(/^\/+/, '')}`;
    const file = resolve(build, v);
    if (!file) {
      if (build.redirects.some((re) => re.test(pathOnly))) continue;
      broken.push(`${ref.kind} ${ref.value} leads to no built file`);
      continue;
    }
    const fragment = v.includes('#') ? v.slice(v.indexOf('#') + 1) : '';
    if (fragment && ref.kind === 'a' && file.endsWith('.html')) {
      const target = build.pages.get(routeOf(build.root, join(build.root, file)));
      if (target && !target.redirect && !target.ids.has(decodeURIComponentSafe(fragment))) broken.push(`a ${ref.value}: no element with that id on the target page`);
    }
  }
  return [...new Set(broken)];
}

function decodeURIComponentSafe(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

function sizesOf(build, page) {
  const local = (set) => [...set].filter((s) => !isExternal(s)).map((s) => resolve(build, s)).filter(Boolean);
  const js = local(page.scripts).reduce((sum, f) => sum + gzOf(build, f), 0);
  const css = local(page.styles).reduce((sum, f) => sum + gzOf(build, f), 0);
  const inlineCss = page.inlineCss.reduce((sum, c) => sum + c.length, 0);
  return { js, css, inlineCss, html: page.htmlGz };
}

/** Every address of another host that a script of the build names. */
function hostsInScripts(build) {
  const hosts = new Set();
  for (const rel of scriptsOf(build)) {
    for (const m of bytesOf(build, rel).toString('utf8').matchAll(/https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi)) hosts.add(m[1].toLowerCase());
  }
  return hosts;
}

// ---------------------------------------------------------------- the table

const rows = [];
/** level: ok, note (worth reading, does not fail) or fail. */
function row(id, check, baseline, candidate, level, result, details = []) {
  let lvl = level;
  let res = result;
  if (lvl === 'fail' && meant.has(id)) {
    lvl = 'note';
    res = `${result} (meant)`;
  }
  rows.push({ id, check, baseline, candidate, level: lvl, result: res, details });
}

/** Where two lists first and last differ, as a short text. */
function firstDifference(a, b, show = 3) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const cut = (s) => (s.length > 160 ? `${s.slice(0, 157)}...` : s);
  const part = (list, from, to) => list.slice(from, Math.min(to, from + show)).map(cut).join(' | ') + (to - from > show ? ` | ... (${to - from} in all)` : '');
  return { start, baseline: part(a, start, endA), candidate: part(b, start, endB), countA: endA - start, countB: endB - start };
}

const percent = (was, is) => {
  const p = (((is - was) / was) * 100).toFixed(1).replace(/^-0\.0$/, '0.0');
  return `${p.startsWith('-') || p === '0.0' ? '' : '+'}${p} %`;
};

const describe = (d) => `at ${d.start}: was [${d.baseline || 'nothing'}] is [${d.candidate || 'nothing'}]`;

const candidate = readBuild(candidateDir);
const baseline = baselineDir ? readBuild(baselineDir) : null;
const languages = ['de', 'en', 'uk', 'tr'];
const languageName = { de: 'German', en: 'English', uk: 'Ukrainian', tr: 'Turkish' };

// Pages.
{
  const c = [...candidate.pages.keys()];
  if (baseline) {
    const b = [...baseline.pages.keys()];
    const gone = b.filter((r) => !candidate.pages.has(r));
    const added = c.filter((r) => !baseline.pages.has(r));
    row('pages', 'Pages (HTML files)', b.length, c.length, gone.length || added.length ? 'fail' : 'ok',
      gone.length || added.length ? `${gone.length} gone, ${added.length} new` : 'the same set',
      [...gone.map((r) => `gone: ${r}`), ...added.map((r) => `new: ${r}`)]);
  } else {
    row('pages', 'Pages (HTML files)', '', c.length, 'ok', 'read');
  }
}

const shared = baseline ? [...candidate.pages.keys()].filter((r) => baseline.pages.has(r)) : [];

/** One row that compares a fact of every shared page. */
function comparePages(id, check, pick, { routes = shared, level = 'fail', explain = null } = {}) {
  const details = [];
  for (const route of routes) {
    const was = pick(baseline.pages.get(route));
    const is = pick(candidate.pages.get(route));
    const a = Array.isArray(was) ? was : String(was ?? '').split('\n');
    const b = Array.isArray(is) ? is : String(is ?? '').split('\n');
    if (a.length === b.length && a.every((x, i) => x === b[i])) continue;
    details.push(`${route}  ${explain ? explain(a, b) : describe(firstDifference(a, b))}`);
  }
  const same = routes.length - details.length;
  row(id, check, `${routes.length} pages`, `${same} the same`, details.length ? level : 'ok', details.length ? `${details.length} differ` : 'the same', details);
}

if (baseline) {
  for (const lang of languages) {
    const routes = shared.filter((r) => languageOf(r) === lang);
    if (routes.length) comparePages(`text-${lang}`, `Visible text, ${languageName[lang]} pages`, (p) => p.text, { routes });
  }
  comparePages('labels', 'Alt texts, titles and ARIA labels', (p) => p.attrTexts);
  comparePages('title', 'Title', (p) => [p.title]);
  comparePages('description', 'Meta description', (p) => p.meta['description'] ?? []);
  comparePages('robots', 'Robots', (p) => p.meta['robots'] ?? []);
  comparePages('canonical', 'Canonical', (p) => [p.canonical ?? '']);
  comparePages('hreflang', 'hreflang', (p) => p.alternates);
  comparePages('og', 'Open Graph and Twitter tags', (p) =>
    Object.keys(p.meta).filter((k) => k.startsWith('og:') || k.startsWith('twitter:') || k.startsWith('fb:')).sort().map((k) => `${k}=${p.meta[k].join(' | ')}`));
  comparePages('lang', 'lang of the page', (p) => [`${p.lang} ${p.dataLang}`]);
}

// JSON-LD.
{
  const count = (build) => [...build.pages.values()].reduce((sum, p) => sum + p.jsonld.length + p.jsonldErrors.length, 0);
  const errors = [...candidate.pages.values()].flatMap((p) => p.jsonldErrors.map((e) => `${p.route}  does not parse: ${e}`));
  row('json-ld-parse', 'JSON-LD blocks that parse', baseline ? count(baseline) - [...baseline.pages.values()].reduce((s, p) => s + p.jsonldErrors.length, 0) : '',
    count(candidate) - errors.length, errors.length ? 'fail' : 'ok', errors.length ? `${errors.length} do not parse` : 'all parse', errors);
  if (baseline) comparePages('json-ld', 'JSON-LD says the same', (p) => p.jsonld, {
    explain: (a, b) => `was ${a.length} blocks, is ${b.length}; first that differs: ${describe(firstDifference(a, b, 1))}`,
  });
}

if (baseline) {
  comparePages('markup', 'Markup, tag by tag, noise taken out', (p) => p.sig, {
    explain: (a, b) => {
      const d = firstDifference(a, b);
      return `${d.countA} tokens were, ${d.countB} are, ${describe(d)}`;
    },
  });
  comparePages('inline-scripts', 'Inline scripts (consent, Google tag, Tag Manager, Pixel)', (p) => p.inlineScripts);
  comparePages('third-parties', 'Other hosts a page names', (p) => [...p.external].sort());
  {
    // How tightly the build writes the rules it copies into a page belongs to the build tool: a
    // note. A rule or a value that differs on a page whose markup did not change is a finding:
    // the page asks for the same rules as before and got others.
    const tight = (blocks) => blocks.join('').replace(/\s+/g, '');
    const core = (blocks) => blocks.map(cssCore).join('\n');
    const details = [];
    const count = { space: 0, seams: 0, rules: 0, unasked: 0 };
    for (const route of shared) {
      const a = baseline.pages.get(route).inlineCss;
      const b = candidate.pages.get(route).inlineCss;
      if (a.length === b.length && a.every((x, i) => x === b[i])) continue;
      const kind = tight(a) === tight(b) ? 'space' : a.length === b.length && core(a) === core(b) ? 'seams' : 'rules';
      count[kind]++;
      const sameMarkup = baseline.pages.get(route).sig.join('\n') === candidate.pages.get(route).sig.join('\n');
      if (kind === 'rules' && sameMarkup) count.unasked++;
      const words = { space: 'white space only', seams: 'white space, an @charset line or merged neighbouring media queries, no rule or value',
        rules: `RULES OR VALUES DIFFER${sameMarkup ? ', and the markup is the same' : ' (so does the markup)'}` }[kind];
      details.push(`${route}  was ${a.join('').length} characters in ${a.length} blocks, is ${b.join('').length} in ${b.length}: ${words}`);
    }
    details.sort((x, y) => Number(y.includes('DIFFER')) - Number(x.includes('DIFFER')));
    row('inline-css', 'Inline CSS (critical CSS of the build tool)', `${shared.length} pages`, `${shared.length - details.length} the same`,
      count.unasked ? 'fail' : details.length ? 'note' : 'ok',
      !details.length ? 'the same' : count.rules ? `${details.length} differ, ${count.rules} in rules or values` : `${details.length} differ, none in a rule or value`, details);
  }
  {
    // The plumbing of the build, each in its own row so that the markup row speaks of content only.
    const kinds = (build) => {
      const tally = new Map();
      for (const route of shared) tally.set(build.pages.get(route).styleSwitch, (tally.get(build.pages.get(route).styleSwitch) ?? 0) + 1);
      return [...tally].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${n}: ${k}`).join('; ');
    };
    const changed = shared.filter((r) => baseline.pages.get(r).styleSwitch !== candidate.pages.get(r).styleSwitch);
    row('style-switch', 'How a page switches its full stylesheet on', `${shared.length} pages`, `${shared.length - changed.length} the same`, changed.length ? 'note' : 'ok',
      changed.length ? `${changed.length} changed` : 'the same', changed.length ? [`was  ${kinds(baseline)}`, `is   ${kinds(candidate)}`] : []);
    const total = (build) => shared.reduce((sum, r) => sum + build.pages.get(r).preloads, 0);
    const differ = shared.filter((r) => baseline.pages.get(r).preloads !== candidate.pages.get(r).preloads);
    row('preloads', 'Script files the pages preload (modulepreload)', total(baseline), total(candidate), differ.length ? 'note' : 'ok',
      differ.length ? `${differ.length} pages differ, the weight is in the JavaScript row` : 'the same',
      differ.map((r) => `${r}  was ${baseline.pages.get(r).preloads}, is ${candidate.pages.get(r).preloads}`));
  }
}

// Links, assets, fragments.
{
  const brokenIn = (build) => new Map([...build.pages.values()].map((p) => [p.route, brokenOn(build, p)]));
  const now = brokenIn(candidate);
  const before = baseline ? brokenIn(baseline) : null;
  const total = (map) => [...map.values()].reduce((sum, list) => sum + list.length, 0);
  const fresh = [];
  const old = [];
  for (const [route, list] of now) {
    for (const item of list) {
      const known = before?.get(route)?.includes(item) ?? false;
      (known ? old : fresh).push(`${route}  ${item}`);
    }
  }
  const level = baseline ? (fresh.length ? 'fail' : old.length ? 'note' : 'ok') : total(now) ? 'fail' : 'ok';
  const result = baseline
    ? fresh.length ? `${fresh.length} new` : old.length ? `none new (${old.length} were there before)` : 'none'
    : total(now) ? `${total(now)} lead nowhere` : 'none';
  row('links', 'Links, assets and fragments that lead nowhere', before ? total(before) : '', total(now), level, result,
    baseline ? [...fresh.map((x) => `new: ${x}`), ...old.map((x) => `before too: ${x}`)] : [...now].flatMap(([r, l]) => l.map((x) => `${r}  ${x}`)));
}

// The critical CSS of a page next to the same page in German. The pages of one route share
// their markup, so the build copies nearly the same rules into each (within 2 % on this site).
// A language whose pages get far less has lost its rules: on Angular 22.3 that was Turkish,
// because the build tool's page scanner miscounts behind a capital "İ" (docs/angular-upgrade.md).
{
  const details = [];
  let compared = 0;
  for (const page of candidate.pages.values()) {
    const m = /^\/(en|uk|tr)(\/.*)?$/.exec(page.route);
    if (!m || page.redirect) continue;
    const german = candidate.pages.get(m[2] ?? '/');
    if (!german || german.redirect || !german.criticalCss) continue;
    compared++;
    if (page.criticalCss < german.criticalCss * 0.9) {
      details.push(`${page.route}  ${page.criticalCss} characters, ${german.route} has ${german.criticalCss} (${Math.round((page.criticalCss / german.criticalCss) * 100)} %)`);
    }
  }
  row('critical-css', 'Critical CSS of a page next to its German version', '', `${compared} pages`, details.length ? 'fail' : 'ok',
    details.length ? `${details.length} pages got under 90 % of it` : 'all within 10 %', details.sort());
}

// Files, byte for byte.
const FACT_FILES = ['sitemap.xml', 'robots.txt', 'llms.txt', '_headers', '_redirects', '.well-known/security.txt', 'data/level44.json'];
if (baseline) {
  const hashOf = (build, rel) => (build.files.has(rel) ? sha(bytesOf(build, rel)) : null);
  for (const rel of FACT_FILES) {
    const was = hashOf(baseline, rel);
    const is = hashOf(candidate, rel);
    const size = (build) => (build.files.has(rel) ? `${bytesOf(build, rel).length} bytes` : 'missing');
    row(rel, rel, size(baseline), size(candidate), was === is && is ? 'ok' : 'fail', was === is && is ? 'identical' : is ? 'differs' : 'missing');
  }
  const other = (build) => [...build.files.keys()].filter((rel) => !rel.endsWith('.html') && !isHashedBundle(rel) && !FACT_FILES.includes(rel));
  const b = other(baseline);
  const c = other(candidate);
  const details = [];
  for (const rel of b) {
    if (!candidate.files.has(rel)) details.push(`gone: ${rel}`);
    else if (hashOf(baseline, rel) !== hashOf(candidate, rel)) details.push(`differs: ${rel}`);
  }
  const added = c.filter((rel) => !baseline.files.has(rel));
  row('assets', 'Images, fonts, data and other files', `${b.length} files`, `${c.length} files`, details.length ? 'fail' : added.length ? 'note' : 'ok',
    details.length ? `${details.length} gone or changed` : added.length ? `identical, ${added.length} new` : 'identical', [...details, ...added.map((rel) => `new: ${rel}`)]);
}

// Security headers.
{
  const read = (build) => (build.files.has('_headers') ? bytesOf(build, '_headers').toString('utf8') : '');
  const text = read(candidate);
  const all = /(^|\n)\/\*\n([\s\S]*?)(\n(?=\S)|$)/.exec(text)?.[2] ?? '';
  const header = (name) => new RegExp(`^\\s+${name}:\\s*(.+)$`, 'im').exec(all)?.[1] ?? null;
  const csp = header('Content-Security-Policy') ?? header('Content-Security-Policy-Report-Only');
  const missing = [];
  for (const name of ['Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) if (!header(name)) missing.push(name);
  if (!csp) missing.push('Content-Security-Policy');
  else for (const part of ["default-src", "object-src 'none'", "base-uri 'self'", 'frame-ancestors']) if (!csp.includes(part)) missing.push(`CSP: ${part}`);
  const mode = (t) => (/^\s+Content-Security-Policy:/im.test(t) ? 'enforced' : /^\s+Content-Security-Policy-Report-Only:/im.test(t) ? 'report-only' : 'none');
  row('headers', 'Security headers for every page', baseline ? `CSP ${mode(read(baseline))}` : '', `CSP ${mode(text)}`, missing.length ? 'fail' : 'ok',
    missing.length ? `${missing.length} missing` : 'HSTS, nosniff, referrer, permissions, CSP', missing.map((m) => `missing: ${m}`));
}

// Other hosts named in the scripts of the build.
{
  const now = hostsInScripts(candidate);
  if (baseline) {
    const before = hostsInScripts(baseline);
    const added = [...now].filter((h) => !before.has(h)).sort();
    const gone = [...before].filter((h) => !now.has(h)).sort();
    row('script-hosts', 'Hosts named in the scripts of the build', before.size, now.size, added.length ? 'fail' : gone.length ? 'note' : 'ok',
      added.length ? `${added.length} new` : gone.length ? `none new, ${gone.length} gone` : 'the same', [...added.map((h) => `new: ${h}`), ...gone.map((h) => `gone: ${h}`)]);
  } else {
    row('script-hosts', 'Hosts named in the scripts of the build', '', now.size, 'ok', 'listed with --details', [...now].sort());
  }
}

// Sealed pages.
{
  const registry = JSON.parse(readFileSync(join(BASE, 'tools', 'intern-pages.json'), 'utf8')).pages;
  const problems = [];
  const { subtle } = webcrypto;
  const encoder = new TextEncoder();
  const bytes = (text) => new Uint8Array(Buffer.from(text ?? '', 'base64'));
  for (const entry of registry) {
    const page = candidate.pages.get(entry.path);
    if (!page) problems.push(`${entry.path}: no prerendered lock screen`);
    else if (!(page.meta['robots'] ?? []).join(' ').includes('noindex')) problems.push(`${entry.path}: the lock screen is not noindex`);
    const rel = `assets/intern/${entry.slug}.sealed.json`;
    if (!candidate.files.has(rel)) {
      problems.push(`${rel}: missing in the build`);
      continue;
    }
    const built = bytesOf(candidate, rel);
    const committed = join(BASE, 'src', 'assets', 'intern', `${entry.slug}.sealed.json`);
    if (existsSync(committed) && sha(readFileSync(committed)) !== sha(built)) problems.push(`${rel}: not the committed seal`);
    if (baseline?.files.has(rel) && sha(bytesOf(baseline, rel)) !== sha(built)) problems.push(`${rel}: differs from the baseline`);
    let envelope;
    try {
      envelope = JSON.parse(built.toString('utf8'));
    } catch {
      problems.push(`${rel}: not JSON`);
      continue;
    }
    if (envelope.kdf !== 'PBKDF2-SHA256' || !(envelope.iterations >= 600000)) problems.push(`${rel}: weaker key derivation than PBKDF2-SHA256 with 600,000 rounds`);
    if (envelope.test) problems.push(`${rel}: a test seal`);
    if (bytes(envelope.salt).length !== 16 || bytes(envelope.iv).length !== 12 || bytes(envelope.data).length < 32) problems.push(`${rel}: salt, IV or data of the wrong size`);
    if (page && page.text.length > 0 && bytes(envelope.data).length > 64) {
      // The lock screen must not carry the content: a page that did would be far longer than its form.
      if (page.text.length > 4000) problems.push(`${entry.path}: ${page.text.length} characters of text on the lock screen`);
    }
    for (const wrong of ['', 'farewell', entry.slug]) {
      try {
        const base = await subtle.importKey('raw', encoder.encode(wrong), 'PBKDF2', false, ['deriveKey']);
        const key = await subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(envelope.salt), iterations: envelope.iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        await subtle.decrypt({ name: 'AES-GCM', iv: bytes(envelope.iv), additionalData: encoder.encode(`farewell-intern:v1:${entry.slug}`) }, key, bytes(envelope.data));
        problems.push(`${rel}: opens with the password "${wrong}"`);
      } catch {
        /* stays closed, as it must */
      }
    }
  }
  const unsealCode = scriptsOf(candidate).some((rel) => bytesOf(candidate, rel).includes('farewell-intern:v1:'));
  if (!unsealCode) problems.push('no script of the build carries the code that opens a seal');
  let opened = 'closed without the password';
  if (flag('keychain')) {
    try {
      execFileSync(process.execPath, [join(BASE, 'tools', 'seal-intern.mjs'), '--check'], { stdio: 'pipe' });
      opened = 'closed without the password, opens with it';
    } catch (error) {
      problems.push(`seal-intern --check: ${String(error.stderr || error.message).trim()}`);
    }
  }
  row('sealed', 'Sealed pages under /intern/', baseline ? `${registry.length} sealed` : '', `${registry.length} sealed`, problems.length ? 'fail' : 'ok',
    problems.length ? `${problems.length} problems` : opened, problems);
}

// Sizes.
{
  const measure = (build) => new Map([...build.pages.values()].filter((p) => !p.redirect).map((p) => [p.route, sizesOf(build, p)]));
  const now = measure(candidate);
  const before = baseline ? measure(baseline) : null;
  const max = (map, key) => [...map].reduce((best, [route, s]) => (s[key] > best.value ? { route, value: s[key] } : best), { route: '', value: 0 });
  const home = (map, key) => map.get('/')?.[key] ?? 0;
  for (const [key, label, budget] of [['js', 'JavaScript', JS_BUDGET], ['html', 'HTML', HTML_BUDGET], ['css', 'CSS files', null]]) {
    const over = (map) => (budget ? [...map].filter(([, s]) => s[key] > budget).map(([route, s]) => `${route}  ${kb(s[key])}`) : []);
    const overNow = over(now);
    const overBefore = before ? over(before) : [];
    const newlyOver = overNow.filter((line) => !overBefore.some((b) => b.split('  ')[0] === line.split('  ')[0]));
    const cell = (map) => `home ${kb(home(map, key))}, most ${kb(max(map, key).value)}`;
    const grew = before ? [...now].filter(([route, s]) => before.has(route) && s[key] > before.get(route)[key] * 1.1 && s[key] - before.get(route)[key] > 2048) : [];
    const level = newlyOver.length ? 'fail' : overNow.length || grew.length ? 'note' : 'ok';
    const result = budget
      ? newlyOver.length ? `${newlyOver.length} pages ${before ? 'newly ' : ''}over ${kb(budget)}` : overNow.length ? `${overNow.length} pages over ${kb(budget)}, as before` : `all under ${kb(budget)}`
      : grew.length ? `${grew.length} pages grew by over 10 %` : 'no budget';
    row(`size-${key}`, key === 'js' ? 'JavaScript a page names (scripts and preloads), compressed' : `${label} a page loads, compressed`, before ? cell(before) : '', cell(now), level, result + (budget && grew.length ? `; ${grew.length} grew by over 10 %` : ''),
      [...newlyOver.map((l) => `${before ? 'newly ' : ''}over the budget: ${l}`), ...overNow.filter((l) => !newlyOver.includes(l)).map((l) => `over the budget before too: ${l}`),
        ...grew.map(([route, s]) => `grew: ${route}  ${kb(before.get(route)[key])} to ${kb(s[key])}`), `largest: ${max(now, key).route}  ${kb(max(now, key).value)}`]);
  }
  const bundles = (build) => [...build.files.keys()].filter((rel) => isHashedBundle(rel));
  const total = (build) => bundles(build).reduce((sum, rel) => sum + gzOf(build, rel), 0);
  row('size-bundles', 'All script and style bundles, compressed', baseline ? `${bundles(baseline).length} files, ${kb(total(baseline))}` : '',
    `${bundles(candidate).length} files, ${kb(total(candidate))}`, 'ok', baseline ? percent(total(baseline), total(candidate)) : '');
}

// ---------------------------------------------------------------- output

if (onePage) {
  const is = candidate.pages.get(onePage);
  const was = baseline?.pages.get(onePage);
  if (!is || !was) {
    console.error(`check-release: ${onePage} is not a page of both builds`);
    process.exit(2);
  }
  const show = (label, a, b) => {
    const d = firstDifference(a, b, 40);
    if (d.countA === 0 && d.countB === 0) return console.log(`${label}: the same`);
    console.log(`${label}: differs from position ${d.start}\n  was: ${d.baseline}\n  is:  ${d.candidate}`);
  };
  show('visible text', was.text.split('\n'), is.text.split('\n'));
  show('labels', was.attrTexts, is.attrTexts);
  show('title', [was.title], [is.title]);
  show('meta', Object.keys(was.meta).sort().map((k) => `${k}=${was.meta[k].join(' | ')}`), Object.keys(is.meta).sort().map((k) => `${k}=${is.meta[k].join(' | ')}`));
  show('canonical and hreflang', [was.canonical ?? '', ...was.alternates], [is.canonical ?? '', ...is.alternates]);
  show('JSON-LD', was.jsonld, is.jsonld);
  show('inline scripts', was.inlineScripts, is.inlineScripts);
  show('markup', was.sig, is.sig);
  show('inline CSS', was.inlineCss, is.inlineCss);
  process.exit(0);
}

const cells = rows.map((r) => [r.check, String(r.baseline), String(r.candidate), r.level === 'ok' ? 'ok' : r.level === 'note' ? 'note' : 'FAIL', r.result]);
const head = ['Check', baseline ? 'Baseline' : '', 'Candidate', '', 'Result'];
const widths = head.map((h, i) => Math.max(h.length, ...cells.map((c) => c[i].length)));
const line = (c) => c.map((cell, i) => cell.padEnd(widths[i])).join('  ').trimEnd();
console.log(`check-release: ${baseline ? `${baselineDir} (baseline) against ` : ''}${candidateDir}\n`);
console.log(line(head));
console.log(widths.map((w) => '-'.repeat(w)).join('  '));
for (const c of cells) console.log(line(c));

const failed = rows.filter((r) => r.level === 'fail');
const notes = rows.filter((r) => r.level === 'note');
if (DETAILS) {
  for (const r of rows.filter((x) => (x.level !== 'ok' || !baseline) && x.details.length)) {
    console.log(`\n${r.level === 'fail' ? 'FAIL' : r.level === 'note' ? 'note' : 'ok  '}  ${r.check} [${r.id}]`);
    for (const d of r.details.slice(0, DETAILS)) console.log(`  ${d}`);
    if (r.details.length > DETAILS) console.log(`  ... ${r.details.length - DETAILS} more (--details all)`);
  }
}
console.log(
  `\n${rows.length} checks: ${rows.length - failed.length - notes.length} ok, ${notes.length} to read, ${failed.length} failed.` +
    (!DETAILS && (failed.length || notes.length) ? ' Run with --details to list them.' : ''),
);
if (jsonOut) writeFileSync(jsonOut, `${JSON.stringify({ baseline: baselineDir, candidate: candidateDir, rows }, null, 2)}\n`);
process.exit(failed.length ? 1 : 0);

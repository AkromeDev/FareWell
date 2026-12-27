#!/usr/bin/env node
/**
 * check-browser: does a new build still look and behave the same in a browser?
 *
 * tools/check-release.mjs compares the files of two builds. This tool compares
 * what a visitor gets once the scripts ran: Angular starts in the browser and
 * draws every page again, so the prerendered file alone does not prove what is
 * on the screen. It serves a baseline and a candidate build from this
 * computer, opens each page of both in a headless browser at desktop and at
 * phone width, and compares:
 *
 *   - the text on the screen (innerText of the page after the scripts ran);
 *   - title, description, robots and canonical as the scripts left them;
 *   - the layout: position and size of every visible element, with its colour,
 *     background, font, line height, letter spacing, border and transform;
 *   - the pixels: a picture of the whole page. Two loads of one build already
 *     differ faintly over wide areas (a moving background) and clearly in up
 *     to 4 pixels, so a pixel counts only when one colour channel differs by
 *     more than 40 of 255, and a view only when more than 200 pixels do. Such
 *     a view is a note to look at, with both pictures kept;
 *   - errors and warnings in the console, the Content-Security-Policy reports
 *     among them (the _headers of each build are served with it);
 *   - requests to this site that fail (a missing image, a script that is gone);
 *   - which addresses of other hosts the page asks for before any consent, and
 *     after "accept all" on the pages that show the cookie banner;
 *   - whether the page scrolls sideways at phone width;
 *   - what the site's own script files weigh that the page fetched before any
 *     click (compressed as check-release counts them): the true weight of a
 *     page, since a file names only some of its scripts.
 *
 * Requests to other hosts are recorded and then blocked, so no statistics are
 * sent and Google, Meta and Cloudflare see nothing of a test run.
 *
 *   node tools/check-browser.mjs --baseline <folder> [--candidate dist/farewell/browser]
 *   node tools/check-browser.mjs --candidate <folder>          one build alone: console, requests, overflow
 *
 *   --pages main|all|/a,/b   which pages (default: main, the list below; all = every prerendered page)
 *   --widths 1280,390        the widths in CSS pixels
 *   --out <folder>           where screenshots go (default: tmp/check-browser)
 *   --shots                  keep a screenshot of every page, not only of those that differ
 *   --walk [n]               also click from / and /en to each of the first n pages they link to
 *                            (default 12) and compare where the click lands: address, head,
 *                            text, layout, console, requests. The router draws that page
 *                            without a page load, which no fresh load above exercises.
 *   --details [n|all]        list what differs
 *   --json <file>            the result as JSON
 *
 * CHECK_BROWSER_PIXELS=1 prints the pixel count of every view whose picture
 * differs, to measure the noise again when the limit seems wrong.
 *
 * The browser: the program in CHROME_BIN, else the Chrome for Testing that
 * Playwright keeps in ~/Library/Caches/ms-playwright. It runs headless with a
 * profile folder of its own in the system's temporary folder, and never touches
 * the Chrome a person uses. Needs Node 22 or newer (built-in WebSocket). No package.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir, tmpdir } from 'node:os';
import { extname, join, relative } from 'node:path';
import { gzipSync, inflateSync } from 'node:zlib';

const BASE = join(import.meta.dirname, '..');

/** The pages a client meets first, in German and English, and one page of each other kind. */
const MAIN_PAGES = [
  '/', '/en', '/price', '/en/price', '/faq', '/en/faq', '/promotionen', '/en/promotionen',
  '/promotionen/lippen-nuernberg', '/promotionen/aesthetische-medizin-nuernberg', '/en/promotionen/aesthetische-medizin-nuernberg',
  '/behandlungen/aesthetische-medizin', '/behandlungen/level-44', '/en/behandlungen/level-44',
  '/karriere', '/impressum', '/datenschutz', '/intern/quick-start/leo', '/uk/price', '/tr/price', '/not-found',
];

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
const widths = String(opt('widths', '1280,390')).split(',').map(Number).filter(Boolean);
const outDir = opt('out', join(BASE, 'tmp', 'check-browser'));
const detailsOpt = opt('details');
const DETAILS = detailsOpt === null ? 0 : detailsOpt === true ? 12 : detailsOpt === 'all' ? Infinity : Number(detailsOpt);
const jsonOut = opt('json');
const walkOpt = opt('walk');
const WALK = walkOpt === null ? 0 : walkOpt === true ? 12 : Number(walkOpt) || 0;

for (const [label, dir] of [['candidate', candidateDir], ['baseline', baselineDir]]) {
  if (dir === null) continue;
  if (dir === true || !existsSync(join(dir, 'index.html'))) {
    console.error(`check-browser: no prerendered build at the ${label} folder ${dir === true ? '(no folder given)' : dir}`);
    process.exit(2);
  }
}
if (typeof WebSocket === 'undefined') {
  console.error('check-browser: needs Node 22 or newer (built-in WebSocket).');
  process.exit(2);
}

function findBrowser() {
  if (process.env.CHROME_BIN && existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const cache = join(homedir(), 'Library', 'Caches', 'ms-playwright');
  if (existsSync(cache)) {
    for (const dir of readdirSync(cache).filter((d) => d.startsWith('chromium-')).sort().reverse()) {
      for (const arch of ['chrome-mac-x64', 'chrome-mac-arm64', 'chrome-mac']) {
        const bin = join(cache, dir, arch, 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing');
        if (existsSync(bin)) return bin;
      }
    }
  }
  return null;
}
const browserBin = findBrowser();
if (!browserBin) {
  console.error('check-browser: no test browser found. Set CHROME_BIN to a Chromium or Chrome for Testing program (not the Chrome a person uses).');
  process.exit(2);
}

// ---------------------------------------------------------------- a static server that answers like Cloudflare Pages

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.pdf': 'application/pdf',
};

function serve(root) {
  const read = (name) => (existsSync(join(root, name)) ? readFileSync(join(root, name), 'utf8') : '');
  // The headers of the "/*" block, the Content-Security-Policy among them.
  const block = /(^|\n)\/\*\n([\s\S]*?)(\n(?=\S)|$)/.exec(read('_headers'))?.[2] ?? '';
  const headers = block.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('!') && !l.startsWith('#') && l.includes(':'))
    .map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()])
    .filter(([name]) => name.toLowerCase() !== 'strict-transport-security');
  const redirects = read('_redirects').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/))
    .filter((p) => p[0]?.startsWith('/') && p[1])
    .map(([from, to, status]) => ({
      re: new RegExp(`^${from.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '(.*)').replace(/:[A-Za-z_]\w*/g, '([^/]+)')}/?$`),
      to,
      status: Number(status) || 302,
    }));
  const fileFor = (path) => {
    const clean = path.replace(/^\/+/, '').replace(/\/+$/, '');
    for (const candidate of clean === '' ? ['index.html'] : [clean, `${clean}.html`, `${clean}/index.html`]) {
      const file = join(root, candidate);
      if (relative(root, file).startsWith('..')) continue;
      try {
        if (statSync(file).isFile()) return { file, body: readFileSync(file) };
      } catch {
        /* not there in this shape */
      }
    }
    return null;
  };
  const server = createServer((req, res) => {
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      path = '/';
    }
    const send = (status, body, type) => {
      for (const [name, value] of headers) res.setHeader(name, value);
      res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(body);
    };
    const hit = fileFor(path);
    if (hit) return send(200, hit.body, TYPES[extname(hit.file).toLowerCase()] ?? 'application/octet-stream');
    const rule = redirects.find((r) => r.re.test(path));
    if (rule && rule.status >= 300 && rule.status < 400) {
      res.writeHead(rule.status, { Location: rule.to.replace(':splat', rule.re.exec(path)?.[1] ?? '') });
      return res.end();
    }
    const notFound = existsSync(join(root, '404.html')) ? readFileSync(join(root, '404.html')) : 'not found';
    return send(404, notFound, 'text/html; charset=utf-8');
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}

// ---------------------------------------------------------------- the browser, over its DevTools protocol

async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'check-browser-'));
  const child = spawn(browserBin, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--use-mock-keychain', '--password-store=basic',
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-component-update',
    '--disable-background-networking', '--hide-scrollbars', '--mute-audio', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let seen = '';
    const timer = setTimeout(() => reject(new Error(`the browser did not start: ${seen.slice(-300)}`)), 60000);
    child.stderr.on('data', (chunk) => {
      seen += chunk;
      const m = /DevTools listening on (ws:\/\/\S+)/.exec(seen);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    child.on('exit', (code) => reject(new Error(`the browser ended with code ${code}: ${seen.slice(-300)}`)));
  });
  const socket = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', () => reject(new Error('no connection to the browser')), { once: true });
  });
  let nextId = 0;
  const waiting = new Map();
  const listeners = new Map(); // session id -> handler
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id !== undefined) {
      const entry = waiting.get(message.id);
      waiting.delete(message.id);
      if (!entry) return;
      if (message.error) entry.reject(new Error(`${entry.method}: ${message.error.message}`));
      else entry.resolve(message.result);
      return;
    }
    listeners.get(message.sessionId ?? '')?.(message.method, message.params);
  });
  const send = (method, params = {}, sessionId = undefined) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      waiting.set(id, { resolve, reject, method });
      socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  const close = async () => {
    try {
      await send('Browser.close');
    } catch {
      /* already gone */
    }
    await new Promise((resolve) => (child.exitCode === null ? child.once('exit', resolve) : resolve()));
    // The profile folder stays in the system's temporary folder, which the system empties.
  };
  return { send, listeners, close };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** What a page looks like, read inside the page. */
const READ_PAGE = `(() => {
  const boxes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
  for (let el = walker.currentNode; el; el = walker.nextNode()) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    let own = '';
    for (const node of el.childNodes) if (node.nodeType === 3) own += node.nodeValue;
    own = own.replace(/\\s+/g, ' ').trim().slice(0, 40);
    boxes.push([el.tagName.toLowerCase(), Math.round(r.left + scrollX), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height),
      cs.color, cs.backgroundColor, cs.fontFamily, cs.fontSize, cs.fontWeight, cs.fontStyle, cs.lineHeight, cs.letterSpacing, cs.textTransform,
      cs.textAlign, cs.textDecorationLine, cs.borderTopWidth + ' ' + cs.borderTopColor, cs.borderTopLeftRadius, cs.backgroundImage.replaceAll(location.origin, 'SITE').slice(0, 160),
      cs.transform, cs.visibility, cs.opacity, own].join('|'));
  }
  const meta = (name) => document.querySelector('meta[name="' + name + '"]')?.getAttribute('content') ?? '';
  return {
    text: document.body.innerText.replace(/[ \\t]+/g, ' ').replace(/\\n\\s*\\n+/g, '\\n').trim(),
    title: document.title,
    head: ['description: ' + meta('description'), 'robots: ' + meta('robots'), 'canonical: ' + (document.querySelector('link[rel="canonical"]')?.href ?? ''),
      'lang: ' + document.documentElement.lang],
    boxes,
    height: document.documentElement.scrollHeight,
    sideways: document.documentElement.scrollWidth > window.innerWidth,
    banner: !!document.querySelector('[data-consent="accept"]'),
    ngVersion: document.querySelector('[ng-version]')?.getAttribute('ng-version') ?? '',
    path: location.pathname,
    links: [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))
      .filter((h) => h && h.startsWith('/') && !h.startsWith('//') && !h.includes('#') && !/\\.[a-z0-9]{2,5}$/i.test(h)))],
  };
})()`;

/** Opens a page and reads it. With `click`, a click on the link with that href comes first, as a visitor moves on inside the app. */
async function openPage(browser, origin, route, width, click = null) {
  const { browserContextId } = await browser.send('Target.createBrowserContext', { disposeOnDetach: true });
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => browser.send(method, params, sessionId);
  const state = { consoleLines: [], failed: [], external: new Set(), scripts: new Set(), inFlight: new Set(), lastActivity: Date.now(), loaded: false, blocked: 0 };
  const tidy = (text) => String(text).split(origin).join('SITE').replace(/\b(main|polyfills|chunk|styles|scripts)-[A-Z0-9]{8}\.(js|css)\b/g, '$1-HASH.$2');

  browser.listeners.set(sessionId, (method, params) => {
    state.lastActivity = Date.now();
    if (method === 'Fetch.requestPaused') {
      const url = params.request.url;
      if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:')) {
        send('Fetch.continueRequest', { requestId: params.requestId }).catch(() => {});
      } else {
        try {
          const u = new URL(url);
          state.external.add(`${u.host}${u.pathname}`);
        } catch {
          state.external.add(url);
        }
        state.blocked++;
        send('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' }).catch(() => {});
      }
    } else if (method === 'Network.requestWillBeSent') {
      state.inFlight.add(params.requestId);
      const url = params.request.url;
      if (url.startsWith(origin) && /\.m?js$/.test(url.split(/[?#]/)[0])) state.scripts.add(decodeURIComponent(new URL(url).pathname));
    } else if (method === 'Network.loadingFinished') {
      state.inFlight.delete(params.requestId);
    } else if (method === 'Network.loadingFailed') {
      state.inFlight.delete(params.requestId);
    } else if (method === 'Network.responseReceived') {
      const { url, status } = params.response;
      if (url.startsWith(origin) && status >= 400 && !(status === 404 && params.type === 'Document')) state.failed.push(`${status} ${tidy(url)}`);
    } else if (method === 'Page.loadEventFired') {
      state.loaded = true;
    } else if (method === 'Runtime.consoleAPICalled') {
      if (params.type === 'error' || params.type === 'warning' || params.type === 'assert') {
        const text = params.args.map((a) => a.value ?? a.description ?? a.unserializableValue ?? '').join(' ');
        state.consoleLines.push(`${params.type}: ${tidy(text).slice(0, 400)}`);
      }
    } else if (method === 'Runtime.exceptionThrown') {
      const d = params.exceptionDetails;
      state.consoleLines.push(`exception: ${tidy(d.exception?.description ?? d.text).slice(0, 400)}`);
    } else if (method === 'Log.entryAdded') {
      const e = params.entry;
      if (e.level !== 'error' && e.level !== 'warning') return;
      // Our own blocking of other hosts is not a finding.
      if (/ERR_BLOCKED_BY_CLIENT/.test(e.text)) return;
      state.consoleLines.push(`${e.level} (${e.source}): ${tidy(e.text).slice(0, 400)}${e.url && !e.url.startsWith(origin) ? ` [${tidy(e.url).slice(0, 120)}]` : ''}`);
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Log.enable');
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Emulation.setDeviceMetricsOverride', { width, height: width < 600 ? 844 : 800, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

  const settle = async (quiet = 700, limit = 25000) => {
    const start = Date.now();
    while (Date.now() - start < limit) {
      if (state.loaded && state.inFlight.size === 0 && Date.now() - state.lastActivity > quiet) return true;
      await sleep(100);
    }
    return false;
  };
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };

  await send('Page.navigate', { url: `${origin}${route}` });
  const calm = await settle();
  await evaluate('document.fonts.ready.then(() => true)').catch(() => {});
  await sleep(300);
  // A transition caught half way would make two loads of one build differ: bring every
  // animation to its end, and an endless one to its start.
  const FINISH = 'document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); a.currentTime = 0; } }), true';
  await evaluate(FINISH).catch(() => {});
  // Pictures further down load lazily; a picture half loaded would make two loads of one build differ.
  await evaluate('Promise.all([...document.images].map((img) => { img.loading = "eager"; return img.decode().catch(() => {}); })).then(() => true)').catch(() => {});
  await settle(300, 8000);
  await evaluate(FINISH).catch(() => {});
  let clicked = null;
  if (click) {
    // The router takes the click, fetches the scripts of the next page and draws it: no new page load.
    clicked = await evaluate(`(() => { const a = [...document.querySelectorAll('a[href]')].find((x) => x.getAttribute('href') === ${JSON.stringify(click)}); if (!a) return false; a.click(); return true; })()`).catch(() => false);
    state.lastActivity = Date.now();
    await sleep(300);
    await settle(700, 20000);
    await evaluate('document.fonts.ready.then(() => true)').catch(() => {});
    await evaluate(FINISH).catch(() => {});
    await evaluate('Promise.all([...document.images].map((img) => { img.loading = "eager"; return img.decode().catch(() => {}); })).then(() => true)').catch(() => {});
    await settle(300, 8000);
    await evaluate(FINISH).catch(() => {});
  }
  const seen = await evaluate(READ_PAGE);
  const beforeConsent = [...state.external].sort();
  const scripts = [...state.scripts].sort(); // the site's own script files asked for up to here, preloads included
  // The picture is taken before the banner is answered, so it shows what a first visit shows.
  const shotHeight = Math.min(seen.height, 12000);
  const picture = Buffer.from(
    (await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: shotHeight, scale: 1 } })).data,
    'base64',
  );

  // After "accept all", on a page that shows the banner: what else is asked for.
  let afterConsent = null;
  if (seen.banner) {
    await evaluate('document.querySelector(\'[data-consent="accept"]\').click(), true').catch(() => {});
    state.lastActivity = Date.now();
    await settle(900, 12000);
    afterConsent = [...state.external].filter((x) => !beforeConsent.includes(x)).sort();
  }

  return {
    ...seen,
    calm,
    console: [...new Set(state.consoleLines)].sort(),
    failed: [...new Set(state.failed)].sort(),
    beforeConsent,
    afterConsent,
    scripts,
    clicked,
    picture,
    pixels: createHash('sha256').update(picture).digest('hex'),
    shot: (file) => {
      mkdirSync(join(file, '..'), { recursive: true });
      writeFileSync(file, picture);
    },
    close: async () => {
      browser.listeners.delete(sessionId);
      await browser.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
    },
  };
}

// ---------------------------------------------------------------- run

function routesOf(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html') && e.name !== 'index.csr.html' && e.name !== '404.html') {
        if (/<title>Redirecting<\/title>/.test(readFileSync(p, 'utf8'))) continue;
        const rel = relative(dir, p).split('\\').join('/').replace(/\.html$/, '');
        out.push(rel === 'index' ? '/' : `/${rel}`);
      }
    }
  };
  walk(dir);
  return out.sort();
}

const pagesOpt = String(opt('pages', 'main'));
const every = routesOf(candidateDir);
const routes = pagesOpt === 'all' ? every : pagesOpt === 'main' ? MAIN_PAGES.filter((r) => every.includes(r)) : pagesOpt.split(',').map((s) => s.trim()).filter(Boolean);

const fileName = (route, width, which) => `${(route === '/' ? 'home' : route.slice(1)).replace(/[^a-zA-Z0-9]+/g, '_')}.${width}.${which}.png`;
const firstDiff = (a, b) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const cut = (s) => (s === undefined ? 'nothing' : s.length > 150 ? `${s.slice(0, 147)}...` : s);
  return `first at ${i}: was [${cut(a[i])}] is [${cut(b[i])}]`;
};

/** The pixels of a PNG as Chrome writes it (8 bit, RGB or RGBA, not interlaced), or null. */
function decodePng(buf) {
  let pos = 8;
  let width = 0;
  let height = 0;
  let bpp = 0;
  const idat = [];
  while (pos < buf.length) {
    const length = buf.readUInt32BE(pos);
    const type = buf.toString('latin1', pos + 4, pos + 8);
    const body = buf.subarray(pos + 8, pos + 8 + length);
    pos += 12 + length;
    if (type === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      bpp = body[9] === 6 ? 4 : body[9] === 2 ? 3 : 0;
      if (body[8] !== 8 || !bpp || body[12] !== 0) return null;
    } else if (type === 'IDAT') idat.push(body);
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const data = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? data[dst + x - bpp] : 0;
      const b = y ? data[dst - stride + x] : 0;
      const c = y && x >= bpp ? data[dst - stride + x - bpp] : 0;
      let v = raw[src + x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      data[dst + x] = v & 255;
    }
  }
  return { width, height, bpp, data };
}

/**
 * How two pictures differ: the number of pixels where one colour channel differs
 * by more than 40 of 255 ("clearly"), and the largest difference seen at all.
 */
function pixelDiff(one, two) {
  const a = decodePng(one);
  const b = decodePng(two);
  if (!a || !b) return null;
  const total = a.width * a.height;
  if (a.width !== b.width || a.height !== b.height) return { clear: total, largest: 255, total, size: `${a.width}x${a.height} and ${b.width}x${b.height}` };
  let clear = 0;
  let largest = 0;
  for (let i = 0, j = 0; i < a.data.length; i += a.bpp, j += b.bpp) {
    const d = Math.max(Math.abs(a.data[i] - b.data[j]), Math.abs(a.data[i + 1] - b.data[j + 1]), Math.abs(a.data[i + 2] - b.data[j + 2]));
    if (d > largest) largest = d;
    if (d > 40) clear++;
  }
  return { clear, largest, total };
}
// Measured on 24.12.2026, 42 views of one build loaded twice: 0 to 4 such pixels a view.
const PIXEL_NOISE = 200;

const BOX_FIELDS = ['tag', 'left', 'top', 'width', 'height', 'colour', 'background', 'font', 'font size', 'weight', 'font style', 'line height', 'letter spacing',
  'text transform', 'text align', 'decoration', 'border', 'radius', 'background image', 'transform', 'visibility', 'opacity', 'text'];
/** Which properties of which element differ, in words. */
function boxDiff(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a[i] === undefined || b[i] === undefined) return `element ${i}: ${a[i] === undefined ? 'one more element' : 'one element less'}`;
  const x = a[i].split('|');
  const y = b[i].split('|');
  const changed = BOX_FIELDS.map((name, k) => (x[k] === y[k] ? null : `${name} was "${x[k]}" is "${y[k]}"`)).filter(Boolean);
  const all = a.reduce((n, line, k) => n + (line === b[k] ? 0 : 1), 0);
  return `${all} elements differ; first is element ${i}, <${x[0]}> at ${x[1]},${x[2]} "${x[x.length - 1]}": ${changed.join('; ')}`;
}

const candidate = await serve(candidateDir);
const baseline = baselineDir ? await serve(baselineDir) : null;
const browser = await launch();
const started = Date.now();

const checks = {
  text: { label: 'Text on the screen after the scripts ran', items: [] },
  head: { label: 'Title, description, robots, canonical after the scripts ran', items: [] },
  layout: { label: 'Layout: place, size, colour and font of every element', items: [] },
  pixels: { label: 'Pixels of the whole page', items: [] },
  console: { label: 'Errors and warnings in the console', items: [] },
  failed: { label: 'Requests to the site that fail', items: [] },
  external: { label: 'Other hosts asked for before any consent', items: [] },
  consent: { label: 'Other hosts asked for after "accept all"', items: [] },
  sideways: { label: 'Pages that scroll sideways', items: [] },
  unsettled: { label: 'Pages that never came to rest', items: [] },
  scripts: { label: 'JavaScript a page fetches before any click, compressed', items: [] },
  walk: { label: 'A click from the home page to each page it links to first', items: [] },
};
let walked = 0;
// What the site's own script files weigh, gzip at level 9 as check-release counts them.
const weights = new Map();
const weigh = (dir, paths) => paths.reduce((sum, path) => {
  const file = join(dir, path);
  if (!weights.has(file)) weights.set(file, existsSync(file) ? gzipSync(readFileSync(file), { level: 9 }).length : 0);
  return sum + weights.get(file);
}, 0);
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const scriptWeight = { before: [], now: [], homeBefore: null, homeNow: null };
const totals = { loads: 0, pixelNoise: 0, pixelNoiseLargest: 0, consoleBefore: 0, consoleNow: 0, failedBefore: 0, failedNow: 0, sidewaysBefore: 0, sidewaysNow: 0, shots: 0 };
const seenExternal = { before: new Set(), now: new Set(), consentBefore: new Set(), consentNow: new Set() };
let version = { baseline: '', candidate: '' };
let done = 0;

try {
  for (const route of routes) {
    for (const width of widths) {
      const where = `${route} @${width}`;
      const is = await openPage(browser, candidate.origin, route, width);
      const was = baseline ? await openPage(browser, baseline.origin, route, width) : null;
      totals.loads += was ? 2 : 1;
      version = { baseline: was?.ngVersion || version.baseline, candidate: is.ngVersion || version.candidate };
      let differs = false;
      let pixelsDiffer = false;
      const note = (key, text) => {
        checks[key].items.push(`${where}  ${text}`);
        differs = true;
      };

      totals.consoleNow += is.console.length;
      totals.failedNow += is.failed.length;
      if (is.sideways) totals.sidewaysNow++;
      is.beforeConsent.forEach((x) => seenExternal.now.add(x));
      (is.afterConsent ?? []).forEach((x) => seenExternal.consentNow.add(x));
      if (!is.calm) checks.unsettled.items.push(`${where}  candidate`);
      const jsNow = weigh(candidateDir, is.scripts);
      scriptWeight.now.push(jsNow);
      if (route === '/') scriptWeight.homeNow ??= jsNow;

      if (was) {
        totals.consoleBefore += was.console.length;
        totals.failedBefore += was.failed.length;
        if (was.sideways) totals.sidewaysBefore++;
        was.beforeConsent.forEach((x) => seenExternal.before.add(x));
        (was.afterConsent ?? []).forEach((x) => seenExternal.consentBefore.add(x));
        if (!was.calm) checks.unsettled.items.push(`${where}  baseline`);
        const jsWas = weigh(baselineDir, was.scripts);
        scriptWeight.before.push(jsWas);
        if (route === '/') scriptWeight.homeBefore ??= jsWas;
        if (jsNow > jsWas * 1.1 && jsNow - jsWas > 2048) checks.scripts.items.push(`${where}  ${kb(jsWas)} in ${was.scripts.length} files, now ${kb(jsNow)} in ${is.scripts.length}`);

        if (was.text !== is.text) note('text', firstDiff(was.text.split('\n'), is.text.split('\n')));
        const headWas = [was.title, ...was.head];
        const headIs = [is.title, ...is.head];
        if (headWas.join('\n') !== headIs.join('\n')) note('head', firstDiff(headWas, headIs));
        if (was.boxes.join('\n') !== is.boxes.join('\n')) note('layout', `${was.boxes.length} elements were, ${is.boxes.length} are, height ${was.height} to ${is.height}; ${boxDiff(was.boxes, is.boxes)}`);
        if (was.pixels !== is.pixels) {
          const d = pixelDiff(was.picture, is.picture);
          if (process.env.CHECK_BROWSER_PIXELS) console.error(`pixels ${where}: ${JSON.stringify(d)}`);
          if (!d || d.clear > PIXEL_NOISE) {
            pixelsDiffer = true;
            checks.pixels.items.push(`${where}  ${!d ? 'not comparable' : d.size ? `another size: ${d.size}` : `${d.clear} pixels differ clearly (${((d.clear / d.total) * 100).toFixed(3)} %)`}: ${fileName(route, width, 'baseline')} and ${fileName(route, width, 'candidate')}`);
          } else {
            totals.pixelNoise++;
            totals.pixelNoiseLargest = Math.max(totals.pixelNoiseLargest, d.largest);
          }
        }
        const freshConsole = is.console.filter((l) => !was.console.includes(l));
        const goneConsole = was.console.filter((l) => !is.console.includes(l));
        if (freshConsole.length) note('console', `new: ${freshConsole.join(' || ').slice(0, 600)}`);
        if (goneConsole.length && !freshConsole.length) checks.console.items.push(`${where}  gone (better): ${goneConsole.join(' || ').slice(0, 300)}`);
        const freshFailed = is.failed.filter((l) => !was.failed.includes(l));
        if (freshFailed.length) note('failed', `new: ${freshFailed.join(', ')}`);
        if (was.beforeConsent.join('\n') !== is.beforeConsent.join('\n')) note('external', `was [${was.beforeConsent.join(', ')}] is [${is.beforeConsent.join(', ')}]`);
        if ((was.afterConsent ?? []).join('\n') !== (is.afterConsent ?? []).join('\n')) note('consent', `was [${(was.afterConsent ?? []).join(', ')}] is [${(is.afterConsent ?? []).join(', ')}]`);
        if (is.sideways && !was.sideways) note('sideways', 'new at this width');
      } else {
        for (const l of is.console) checks.console.items.push(`${where}  ${l}`);
        for (const l of is.failed) checks.failed.items.push(`${where}  ${l}`);
        if (is.sideways) checks.sideways.items.push(where);
      }

      if (differs || flag('shots') || pixelsDiffer) {
        is.shot(join(outDir, fileName(route, width, 'candidate')));
        if (was) was.shot(join(outDir, fileName(route, width, 'baseline')));
        totals.shots += was ? 2 : 1;
      }
      await is.close();
      if (was) await was.close();
      // A long run says where it is, on stderr, so the table on stdout stays clean.
      done++;
      if (routes.length * widths.length > 60 && done % 20 === 0) {
        process.stderr.write(`check-browser: ${done} of ${routes.length * widths.length} views, ${Math.round((Date.now() - started) / 1000)} s\n`);
      }
    }
  }
  // The walk: every page above was loaded afresh. A visitor also moves on by a click, and
  // then the router fetches the next page's scripts and draws it without a page load.
  if (WALK) {
    for (const start of ['/', '/en'].filter((r) => every.includes(r))) {
      const probe = await openPage(browser, candidate.origin, start, widths[0]);
      const links = probe.links.filter((h) => h !== start).slice(0, WALK);
      await probe.close();
      for (const href of links) {
        for (const width of widths) {
          const where = `${start} -> ${href} @${width}`;
          const is = await openPage(browser, candidate.origin, start, width, href);
          const was = baseline ? await openPage(browser, baseline.origin, start, width, href) : null;
          totals.loads += was ? 2 : 1;
          walked++;
          const found = [];
          if (!is.clicked) found.push('the link is not on the page');
          if (was) {
            if (was.path !== is.path) found.push(`lands on ${is.path}, was ${was.path}`);
            if ([was.title, ...was.head].join('\n') !== [is.title, ...is.head].join('\n')) found.push(`head: ${firstDiff([was.title, ...was.head], [is.title, ...is.head])}`);
            if (was.text !== is.text) found.push(`text: ${firstDiff(was.text.split('\n'), is.text.split('\n'))}`);
            if (was.boxes.join('\n') !== is.boxes.join('\n')) found.push(`layout: ${was.boxes.length} elements were, ${is.boxes.length} are; ${boxDiff(was.boxes, is.boxes)}`);
            const freshConsole = is.console.filter((l) => !was.console.includes(l));
            if (freshConsole.length) found.push(`console, new: ${freshConsole.join(' || ').slice(0, 400)}`);
            const freshFailed = is.failed.filter((l) => !was.failed.includes(l));
            if (freshFailed.length) found.push(`requests that fail, new: ${freshFailed.join(', ')}`);
          } else {
            if (is.path === start) found.push('the click led nowhere');
            if (is.failed.length) found.push(`requests that fail: ${is.failed.join(', ')}`);
            const errors = is.console.filter((l) => !l.startsWith('warning'));
            if (errors.length) found.push(`console: ${errors.join(' || ').slice(0, 400)}`);
          }
          if (found.length) {
            checks.walk.items.push(`${where}  ${found.join('; ')}`);
            is.shot(join(outDir, fileName(`/${start === "/" ? "home" : start.slice(1)}_to_${href}`, width, 'candidate')));
            if (was) was.shot(join(outDir, fileName(`/${start === "/" ? "home" : start.slice(1)}_to_${href}`, width, 'baseline')));
            totals.shots += was ? 2 : 1;
          }
          await is.close();
          if (was) await was.close();
        }
      }
    }
  }
} finally {
  await browser.close();
  candidate.server.close();
  baseline?.server.close();
}

// ---------------------------------------------------------------- output

const pagesCount = routes.length * widths.length;
const rows = [];
const add = (id, before, now, level, result) => rows.push({ id, check: checks[id]?.label ?? id, baseline: before, candidate: now, level, result, details: checks[id]?.items ?? [] });
const real = (id) => checks[id].items.filter((l) => !l.includes('gone (better)'));

if (baseline) {
  add('text', `${pagesCount} views`, `${pagesCount - checks.text.items.length} the same`, checks.text.items.length ? 'fail' : 'ok', checks.text.items.length ? `${checks.text.items.length} differ` : 'the same');
  add('head', `${pagesCount} views`, `${pagesCount - checks.head.items.length} the same`, checks.head.items.length ? 'fail' : 'ok', checks.head.items.length ? `${checks.head.items.length} differ` : 'the same');
  add('layout', `${pagesCount} views`, `${pagesCount - checks.layout.items.length} the same`, checks.layout.items.length ? 'fail' : 'ok', checks.layout.items.length ? `${checks.layout.items.length} differ` : 'the same');
  add('pixels', `${pagesCount} views`, `${pagesCount - checks.pixels.items.length} the same`, checks.pixels.items.length ? 'note' : 'ok',
    (checks.pixels.items.length ? `${checks.pixels.items.length} to look at` : 'the same') + (totals.pixelNoise ? ` (${totals.pixelNoise} within noise)` : ''));
  add('console', `${totals.consoleBefore} lines`, `${totals.consoleNow} lines`, real('console').length ? 'fail' : checks.console.items.length ? 'note' : 'ok',
    real('console').length ? `${real('console').length} views with new lines` : checks.console.items.length ? 'none new, some gone' : 'the same');
  add('failed', totals.failedBefore, totals.failedNow, checks.failed.items.length ? 'fail' : 'ok', checks.failed.items.length ? `${checks.failed.items.length} views with new failures` : 'none new');
  add('external', `${seenExternal.before.size} addresses`, `${seenExternal.now.size} addresses`, checks.external.items.length ? 'fail' : 'ok', checks.external.items.length ? `${checks.external.items.length} views differ` : 'the same');
  add('consent', `${seenExternal.consentBefore.size} addresses`, `${seenExternal.consentNow.size} addresses`, checks.consent.items.length ? 'fail' : 'ok', checks.consent.items.length ? `${checks.consent.items.length} views differ` : 'the same');
  add('sideways', totals.sidewaysBefore, totals.sidewaysNow, checks.sideways.items.length ? 'fail' : totals.sidewaysNow ? 'note' : 'ok', checks.sideways.items.length ? `${checks.sideways.items.length} new` : totals.sidewaysNow ? 'none new' : 'none');
} else {
  add('console', '', `${totals.consoleNow} lines`, totals.consoleNow ? 'note' : 'ok', totals.consoleNow ? 'to read' : 'clean');
  add('failed', '', totals.failedNow, totals.failedNow ? 'fail' : 'ok', totals.failedNow ? 'failures' : 'none');
  add('external', '', `${seenExternal.now.size} addresses`, 'ok', [...seenExternal.now].sort().join(', ') || 'none');
  add('consent', '', `${seenExternal.consentNow.size} addresses`, 'ok', [...seenExternal.consentNow].sort().join(', ') || 'none');
  add('sideways', '', totals.sidewaysNow, totals.sidewaysNow ? 'fail' : 'ok', totals.sidewaysNow ? 'pages scroll sideways' : 'none');
}
{
  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const cell = (list, home) => (list.length ? `${home === null ? '' : `home ${kb(home)}, `}average ${kb(mean(list))}, most ${kb(Math.max(...list))}` : '');
  const change = scriptWeight.before.length ? `average ${(((mean(scriptWeight.now) - mean(scriptWeight.before)) / mean(scriptWeight.before)) * 100).toFixed(1).replace(/^(?=\d)/, '+')} %` : 'counted';
  add('scripts', cell(scriptWeight.before, scriptWeight.homeBefore), cell(scriptWeight.now, scriptWeight.homeNow), checks.scripts.items.length ? 'note' : 'ok',
    checks.scripts.items.length ? `${change}; ${checks.scripts.items.length} views grew by over 10 %` : change);
}
if (WALK) {
  add('walk', baseline ? `${walked} clicks` : '', baseline ? `${walked - checks.walk.items.length} the same` : `${walked} clicks`, checks.walk.items.length ? 'fail' : 'ok',
    checks.walk.items.length ? `${checks.walk.items.length} ${baseline ? 'differ' : 'with a finding'}` : baseline ? 'the same' : 'no finding');
}
if (checks.unsettled.items.length) add('unsettled', '', checks.unsettled.items.length, 'note', 'read with care: still loading after 25 s');

const cells = rows.map((r) => [r.check, String(r.baseline), String(r.candidate), r.level === 'ok' ? 'ok' : r.level === 'note' ? 'note' : 'FAIL', r.result]);
const head = ['Check', baseline ? `Baseline${version.baseline ? ` (Angular ${version.baseline})` : ''}` : '', `Candidate${version.candidate ? ` (Angular ${version.candidate})` : ''}`, '', 'Result'];
const widthsOf = head.map((h, i) => Math.max(h.length, ...cells.map((c) => c[i].length)));
const line = (c) => c.map((cell, i) => cell.padEnd(widthsOf[i])).join('  ').trimEnd();
console.log(`check-browser: ${routes.length} pages at ${widths.join(' and ')} px, ${totals.loads} page loads in ${Math.round((Date.now() - started) / 1000)} s\n`);
console.log(line(head));
console.log(widthsOf.map((w) => '-'.repeat(w)).join('  '));
for (const c of cells) console.log(line(c));
if (baseline) {
  console.log(`\nAsked for before consent: ${[...seenExternal.now].sort().join(', ') || 'nothing'}`);
  console.log(`Asked for after "accept all": ${[...seenExternal.consentNow].sort().join(', ') || 'nothing more'}`);
}
if (DETAILS) {
  for (const r of rows.filter((x) => x.details.length && (x.level !== 'ok' || !baseline))) {
    console.log(`\n${r.level === 'fail' ? 'FAIL' : r.level === 'note' ? 'note' : 'ok  '}  ${r.check} [${r.id}]`);
    for (const d of r.details.slice(0, DETAILS)) console.log(`  ${d}`);
    if (r.details.length > DETAILS) console.log(`  ... ${r.details.length - DETAILS} more (--details all)`);
  }
}
const failed = rows.filter((r) => r.level === 'fail');
console.log(`\n${rows.length} checks: ${rows.filter((r) => r.level === 'ok').length} ok, ${rows.filter((r) => r.level === 'note').length} to read, ${failed.length} failed.` +
  (totals.shots ? ` ${totals.shots} screenshots in ${outDir}.` : '') + (!DETAILS && rows.some((r) => r.level !== 'ok') ? ' Run with --details to list them.' : ''));
if (jsonOut) writeFileSync(jsonOut, `${JSON.stringify({ baseline: baselineDir, candidate: candidateDir, routes, widths, version, rows }, null, 2)}\n`);
process.exit(failed.length ? 1 : 0);

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const { createPath, snapshot } = require('../2027-stargazing-calendar/example/snapshot.js');
const { validateSnapshotTitle } = require('../view/snapshot-title.js');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

test('the 2027 example round-trips and includes every published moon phase date', () => {
  const url = createPath();
  const [launcher, fragment] = url.split('#');
  assert.equal(launcher, '/view/?sample=1&source=stargazing-2027');
  assert.match(fragment, /^ym1\.json\.[A-Za-z0-9_-]+$/);
  const bytes = Buffer.from(fragment.slice('ym1.json.'.length), 'base64url');
  assert.ok(fragment.length < 60000 && bytes.length < 50000);
  assert.deepEqual(JSON.parse(bytes.toString('utf8')), snapshot);
  assert.doesNotThrow(() => validateSnapshotTitle(snapshot));

  const article = read('2027-stargazing-calendar/index.html');
  const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const byCategory = id => snapshot.ranges.filter(range => range.categoryId === id);
  const darkSky = byCategory('dark-sky');
  const fullMoons = byCategory('full-moons');
  assert.equal(darkSky.length, 13);
  assert.equal(fullMoons.length, 12);
  for (const range of darkSky) {
    const start = Date.parse(range.startDate + 'T00:00:00Z');
    const end = Date.parse(range.endDate + 'T00:00:00Z');
    assert.equal(end - start, 4 * 86400000);
    const middle = new Date((start + end) / 2);
    assert.equal(range.id, 'dark-sky-' + middle.toISOString().slice(5, 10));
    assert.ok(article.includes(dayFormat.format(middle) + ', ' + /\d\d:\d\d/.exec(range.note)[0]));
  }
  for (const range of fullMoons) {
    assert.equal(range.startDate, range.endDate);
    const date = new Date(range.startDate + 'T00:00:00Z');
    assert.ok(article.includes(dayFormat.format(date) + ', ' + /\d\d:\d\d/.exec(range.note)[0]));
  }
  const example = read('2027-stargazing-calendar/example/index.html');
  assert.match(example, /name="robots" content="noindex"/);
  assert.doesNotMatch(example, /posthog|gtag|ym1\.json/);
  assert.doesNotMatch(article, /ym1\.json/);
});

test('article destinations, metadata, and conversion events use the existing analytics contract', () => {
  const stargazing = '/2027-stargazing-calendar/';
  const comparison = '/year-view-calendar-apps/';
  const sitemap = read('sitemap.xml');
  const sample = (destination, location) => ['sample_calendar_cta_clicked', destination, location, false];
  const mac = location => ['mac_waitlist_form_clicked', '/mac/', location, false];
  const store = (campaign, location) => [
    'chrome_store_cta_clicked',
    new RegExp(`^https://chromewebstore\\.google\\.com/.*[?&]utm_campaign=${campaign}$`),
    location,
    true,
  ];
  const cases = [
    [stargazing, [
      ['sample_calendar_cta_clicked', stargazing + 'example/', 'stargazing-hero', false],
      ['sample_calendar_cta_clicked', stargazing + 'example/', 'stargazing-footer', false],
      ['mac_waitlist_form_clicked', '/mac/', 'stargazing-mac', false],
    ]],
    [comparison, [
      ['chrome_store_cta_clicked', /^https:\/\/chromewebstore\.google\.com\/.*[?&]utm_campaign=year_view_calendar_apps$/, 'year-view-chrome', true],
      ['mac_waitlist_form_clicked', '/mac/', 'year-view-mac', false],
    ]],
    ['/2027-pto-planner/', [
      sample('/vacation-planner/example/', 'pto-final'),
      store('pto_2027', 'pto-final'),
      mac('pto-mac'),
    ]],
    ['/apple-calendar-year-view/', [
      sample('/vacation-planner/example/', 'apple-year-example'),
      sample('/vacation-planner/example/', 'apple-year-caption'),
      store('apple_calendar_guide', 'apple-year-chrome'),
      sample('/sample/', 'apple-year-final'),
      mac('apple-year-final'),
    ]],
    ['/calendar-day-totals/', [
      sample('/project-planner/example/', 'day-totals-hero'),
      sample('/project-planner/example/?plan=revised', 'day-totals-revised'),
      store('calendar_day_totals', 'day-totals-chrome'),
      mac('day-totals-mac'),
    ], 'year-view-calendar-apps/index.html'],
    ['/local-first-calendar/', [
      store('local_first_calendar', 'local-first-chrome'),
      sample('/sample/', 'local-first-sample'),
      mac('local-first-mac'),
    ], 'year-view-calendar-apps/index.html'],
  ];
  for (const [route, expected, discovery = 'index.html'] of cases) {
    const article = read(route.slice(1) + 'index.html');
    const url = 'https://yearmap.app' + route;
    assert.ok(read(discovery).includes(`href="${route}"`));
    assert.equal(sitemap.split(`<loc>${url}</loc>`).length, 2);
    assert.ok(article.includes(`rel="canonical" href="${url}"`));
    assert.ok(article.includes(`property="og:url" content="${url}"`));

    const posthog = [], ga = [], listeners = {};
    const context = {
      posthog: { __loaded: true, init() {}, capture: (...args) => posthog.push(args) },
      gtag: (...args) => ga.push(args),
      document: { body: { dataset: {} }, addEventListener: (name, fn) => { listeners[name] = fn; } },
      location: { origin: 'https://yearmap.app', pathname: route, search: '', hash: '' },
      addEventListener() {},
    };
    context.window = context;
    vm.runInNewContext(read('assets/posthog.js'), context);

    const links = [...article.matchAll(/<a\b([^>]+)>(.*?)<\/a>/g)]
      .filter(([, attrs]) => /href="(?:https:\/\/chromewebstore\.google\.com\/|\/mac\/)|data-analytics-event="sample_calendar_cta_clicked"/.test(attrs));
    assert.equal(links.length, expected.length, route);
    for (const [index, [, attrs, content]] of links.entries()) {
      const [event, destination, linkLocation, external] = expected[index];
      const href = /href="([^"]+)"/.exec(attrs)[1].replace(/&amp;/g, '&');
      if (destination instanceof RegExp) assert.match(href, destination);
      else assert.equal(href, destination);
      const link = {
        dataset: {
          analyticsEvent: /data-analytics-event="([^"]+)"/.exec(attrs)?.[1],
          analyticsLocation: /data-analytics-location="([^"]+)"/.exec(attrs)?.[1],
        },
        getAttribute: () => href,
        textContent: content.replace(/<[^>]*>/g, ''),
      };
      listeners.click({ target: { closest: () => link } });
      const [phEvent, phProps] = posthog.at(-1);
      const [kind, gaEvent, gaProps] = ga.at(-1);
      assert.equal(kind, 'event');
      assert.deepEqual([phEvent, phProps.href, phProps.link_location, phProps.is_external], [event, href, linkLocation, external]);
      assert.deepEqual([gaEvent, gaProps.link_url, gaProps.link_location, gaProps.is_external], [event, href, linkLocation, external]);
      assert.equal(gaProps.page_location, url);
      assert.doesNotMatch(JSON.stringify([phProps, gaProps]), /#|ym1\./);
    }
  }
});

test('the PTO calculator counts all employer holiday combinations and updates requested dates', () => {
  const inputs = Array.from({ length: 5 }, (_, index) => ({ checked: index < 4 }));
  const rows = Array.from({ length: 4 }, () => ({ cells: [{}, {}, {}] }));
  const cost = {};
  const listeners = {};
  const planner = {
    hidden: true,
    querySelectorAll: () => inputs,
    addEventListener: (name, callback) => { listeners[name] = callback; },
  };
  const nodes = { '#planner': planner, '#trips': { rows }, '#cost': cost };
  vm.runInNewContext(read('2027-pto-planner/planner.js'), {
    document: { querySelector: selector => nodes[selector] },
    window: { addEventListener: (name, callback) => { listeners[name] = callback; } },
  });

  assert.equal(planner.hidden, false);
  assert.equal(cost.textContent, '10 PTO days');
  assert.equal(rows[0].cells[1].textContent, 'June 1–4');
  for (let mask = 0; mask < 32; mask += 1) {
    inputs.forEach((input, index) => { input.checked = Boolean(mask & (1 << index)); });
    listeners.change();
    const paidDays = inputs.filter(input => input.checked).length;
    assert.equal(cost.textContent, `${14 - paidDays} PTO days`);
  }
  assert.equal(rows[3].cells[1].textContent, 'None');
  inputs[3].checked = false;
  listeners.pageshow();
  assert.equal(rows[3].cells[1].textContent, 'Nov 25');
});

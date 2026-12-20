const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const read = filename => fs.readFileSync(path.join(__dirname, '..', filename), 'utf8');
const eventName = 'mac_waitlist_form_clicked';

test('the homepage Mac CTA opens the landing page and the landing page CTAs open Tally', () => {
  const cases = [
    ['index.html', '/', [['/mac/', 'mac', false]]],
    ['mac/index.html', '/mac/', [
      ['https://tally.so/r/Ge1yWQ', 'mac-hero', true],
      ['https://tally.so/r/Ge1yWQ', 'mac-footer', true],
    ]],
  ];

  for (const [file, pathname, expected] of cases) {
    const hits = { posthog: [], ga: [] };
    const listeners = {};
    const context = {
      posthog: { __loaded: true, init() {}, capture: (...args) => hits.posthog.push(args) },
      gtag: (...args) => hits.ga.push(args),
      document: { body: { dataset: {} }, addEventListener: (name, fn) => { listeners[name] = fn; } },
      location: { origin: 'https://yearmap.app', pathname, search: '', hash: '' },
      addEventListener() {},
    };
    context.window = context;
    vm.runInNewContext(read('assets/posthog.js'), context);

    const links = [...read(file).matchAll(/<a\b([^>]+)>(.*?)<\/a>/g)]
      .filter(([, attrs]) => attrs.includes(`data-analytics-event="${eventName}"`));
    assert.equal(links.length, expected.length);
    for (const [index, [, attrs, label]] of links.entries()) {
      const href = /href="([^"]+)"/.exec(attrs)[1];
      const location = /data-analytics-location="([^"]+)"/.exec(attrs)[1];
      const link = {
        dataset: { analyticsEvent: eventName, analyticsLocation: location },
        textContent: label,
        getAttribute: () => href,
      };
      listeners.click({ target: { closest: () => link } });
      const [phEvent, phProps] = hits.posthog.at(-1);
      const [kind, gaEvent, gaProps] = hits.ga.at(-1);
      assert.equal(phEvent, eventName);
      assert.equal(kind, 'event');
      assert.equal(gaEvent, eventName);
      assert.deepEqual([phProps.href, phProps.link_location, phProps.is_external], expected[index]);
      assert.deepEqual([gaProps.link_url, gaProps.link_location, gaProps.is_external], expected[index]);
      assert.equal(gaProps.page_location, 'https://yearmap.app' + pathname);
      assert.doesNotMatch(JSON.stringify([phProps, gaProps]), /#|ym1\./);
    }
  }
});

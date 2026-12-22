import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const client = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
  .find((match) => match[1].includes('data-christmas-sale'))?.[1];

test('built home renders the approved badge, actual logos and unchanged links', () => {
  assert.ok(client, 'built splash client script present');
  assert.match(html, /<p class="el-sale" hidden[^>]*>.*Currently 20% off<\/p>/s);
  assert.doesNotMatch(html, /30-day subscriptions|Ends 31 January/i);
  assert.match(html, /<img class="el-logo" src="\/images\/elplugins-splash-logo.png"/);
  assert.match(html, /<img class="el-logo el-christmas-logo" src="\/images\/elplugins-christmas-logo.png"/);
  assert.match(html, /<a class="el-button el-discord" href="https:\/\/discord.gg\//);
  assert.match(html, /<a class="el-button el-store" href="https:\/\/store.elplugins.com\//);
  assert.ok(fs.existsSync(new URL('../dist/images/elplugins-christmas-logo.png', import.meta.url)));
});

test('built client enables the sale then removes it automatically on the deadline while keeping the ripple control', () => {
  const end = Date.parse('2027-02-01T00:00:00Z');
  let now = end - 1000;
  let active = false;
  let timeout;
  let ripple;
  const badge = { hidden: true };
  const trigger = { hidden: true, addEventListener(name, run) { if (name === 'click') ripple = run; } };
  const effects = {};
  const splash = {
    querySelector(selector) { return selector === '.el-sale' ? badge : null; },
    toggleAttribute(name, value) { assert.equal(name, 'data-christmas-sale'); active = value; },
  };
  const windowEvents = {};
  const documentEvents = {};
  vm.runInNewContext(client, {
    Date: class extends Date { static now() { return now; } },
    setTimeout(fn, delay) { timeout = { fn, delay }; return 1; },
    clearTimeout() { timeout = undefined; },
    matchMedia: () => ({ matches: false }),
    window: { addEventListener(name, fn) { windowEvents[name] = fn; } },
    document: {
      querySelector(selector) {
        return { '.el-splash': splash, '.el-splash .anchor-trigger': trigger, '.el-splash .anchor-effects': effects }[selector] ?? null;
      },
      addEventListener(name, fn) { documentEvents[name] = fn; },
    },
  });
  assert.equal(active, true);
  assert.equal(badge.hidden, false);
  assert.equal(trigger.hidden, false);
  assert.equal(typeof ripple, 'function');
  assert.equal(timeout.delay, 1000);
  now = end;
  timeout.fn();
  assert.equal(active, false);
  assert.equal(badge.hidden, true);
  assert.equal(timeout, undefined);
  assert.equal(typeof ripple, 'function');
  assert.equal(typeof windowEvents.pageshow, 'function');
  assert.equal(typeof documentEvents.visibilitychange, 'function');
});

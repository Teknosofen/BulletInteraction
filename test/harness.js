/*
 * Minimal DOM stub, enough to run the simulator headlessly under Node.
 *
 * The control bounds and defaults are parsed out of the HTML at load time
 * rather than duplicated here, so adding or retuning a slider cannot silently
 * desynchronise the tests from the page. Canvas calls go to a no-op proxy: the
 * tests check numbers and generated markup, not pixels.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.dirname(__dirname);
const HTML = path.join(ROOT, 'bullet-interaction-sim.html');
const SIM = path.join(ROOT, 'build', 'sim.js');

// keep build/sim.js in step with the HTML without needing a separate step
function ensureBuild() {
  const stale = !fs.existsSync(SIM) ||
    fs.statSync(SIM).mtimeMs < fs.statSync(HTML).mtimeMs;
  if (stale) {
    execFileSync('python3', [path.join(ROOT, 'tools', 'extract-js.py')], { stdio: 'inherit' });
  }
}
ensureBuild();

const html = fs.readFileSync(HTML, 'utf8');

// --- control bounds and defaults, straight from the markup --------------
const RANGE = {};
const reRange = /<input type="range" id="(\w+)" min="(-?[\d.]+)" max="(-?[\d.]+)"[^>]*value="(-?[\d.]+)"/g;
let m;
while ((m = reRange.exec(html)) !== null) {
  RANGE[m[1]] = { min: m[2], max: m[3], value: m[4] };
}
const SELECT = {};
const reSel = /<select id="(\w+)">([\s\S]*?)<\/select>/g;
while ((m = reSel.exec(html)) !== null) {
  const opts = [...m[2].matchAll(/value="([\w-]+)"/g)].map(o => o[1]);
  const sel = m[2].match(/value="([\w-]+)"[^>]*selected/);
  SELECT[m[1]] = { options: opts, value: sel ? sel[1] : opts[0] };
}

const ctx = new Proxy({}, {
  get: (t, k) => {
    if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'measureText') return () => ({ width: 10 });
    return () => {};
  }
});

const els = {};
function mk(id) {
  if (els[id]) return els[id];
  const r = RANGE[id], s = SELECT[id];
  els[id] = {
    id,
    value: r ? r.value : (s ? s.value : ''),
    min: r ? r.min : undefined,
    max: r ? r.max : undefined,
    type: r ? 'range' : (s ? 'select-one' : 'div'),
    textContent: '', innerHTML: '', hidden: true,
    style: {}, dataset: {}, options: [], children: [],
    width: 900, height: 440,
    addEventListener() {}, setAttribute() {}, closest() { return null; },
    getContext() { return ctx; }
  };
  return els[id];
}

global.document = {
  getElementById: mk,
  querySelectorAll: () => [],
  addEventListener() {}
};
global.window = { addEventListener() {}, requestAnimationFrame: f => f() };
global.requestAnimationFrame = f => { f(); return 1; };
global.cancelAnimationFrame = () => {};
global.getComputedStyle = () => ({
  getPropertyValue: n => ({
    '--comp': '#F0A93B', '--exp': '#35B8C9', '--ink': '#DCE5EE', '--dim': '#7288A0',
    '--dimmer': '#4A5D72', '--rule': '#1F2B37', '--rule-hi': '#2E4052',
    '--chalk': '#E8EDF2', '--panel': '#0F151C'
  }[n] || '#888888')
});

require(SIM);

// --- helpers for the test scripts ---------------------------------------
const api = {
  els,
  S: global.__S,
  CART: global.__CART,
  set(id, v) { mk(id).value = String(v); return api; },
  // the stub does not dispatch events, so the loaded bullet is set directly
  pick(name) { global.__S.sel = name; mk('cSel').value = name; return api; },
  pattern(name) { mk('cPat').value = name; return api; },
  cartridge(key) { global.__applyCartridge(key); return api; },
  refresh(quick) { global.__refresh(!!quick); return api; },
  /** read a value out of the rendered readout strip */
  read(label) {
    const t = els.reads.innerHTML;
    const parts = t.split('<div class="k">' + label + '</div>');
    if (parts.length < 2) return null;
    return parts[1].split(/>/)[1].split('<')[0].trim();
  },
  num(label) { const v = api.read(label); return v === null ? NaN : parseFloat(v); },
  verdict() { return els.vWord.textContent; },
  warnings() { return (els.caution.innerHTML.match(/<b>/g) || []).length; },
  /** configure a case in one call */
  setup({ pattern = 'pair', cartridge = 'm80', bullet = 'B', sep = 2, lead = 0, range = 25 } = {}) {
    api.pattern(pattern).cartridge(cartridge);
    global.__S.lagOv = {};
    api.set('cSep', sep).set('cLead', lead).set('cRange', range).pick(bullet).refresh(false);
    return api;
  }
};
module.exports = api;

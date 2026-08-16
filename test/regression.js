/*
 * Regression suite.
 *
 * Most of these are not curve-fits to previous output. They are properties the
 * model must satisfy for structural reasons — symmetry, linearity, the one-way
 * nature of supersonic influence — so a failure points at a real defect rather
 * than at a changed constant. The handful of numeric checks are marked as such.
 *
 *   node test/regression.js
 */
'use strict';
const h = require('./harness.js');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('  ok    ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (detail ? '   [' + detail + ']' : '')); }
}
function near(a, b, tol) { return Math.abs(a - b) <= tol; }
function group(t) { console.log('\n' + t); }

/* ------------------------------------------------ supersonic, structural */
group('Supersonic — structural properties');

h.setup({ pattern: 'pair', cartridge: 'm80', bullet: 'B', sep: 2 });
const pairF = h.num('Lateral force');
ok('a level pair is pushed apart', pairF > 0, 'F=' + pairF);

// influence cannot travel upstream: a bullet in front feels nothing at all
h.setup({ pattern: 'pair', cartridge: 'm80', bullet: 'B', sep: 2, lead: 3 });
ok('a leading bullet feels nothing (one-way influence)',
  Math.abs(h.num('Lateral force')) < 1e-9, 'F=' + h.num('Lateral force'));

// the coupling is self-terminating once the wave sweeps past the base
h.setup({ pattern: 'pair', cartridge: 'm80', bullet: 'B', sep: 4 });
ok('coupling switches off beyond the cut-off spacing',
  Math.abs(h.num('Lateral force')) < 1e-9);

// a bullet in a symmetric row is loaded but balanced - not the same as untouched
h.setup({ pattern: 'line3', cartridge: 'm80', bullet: 'B', sep: 2 });
ok('middle of a row of three reports BALANCED, not NO CONTACT',
  h.verdict() === 'BALANCED', h.verdict());

/* ------------------------------------------- hexagonal cluster, symmetry */
group('Seven-body cluster — symmetry identities');

h.setup({ pattern: 'hex7', cartridge: 'm80', bullet: 'C', sep: 2 });
ok('centre carries exactly zero net force', Math.abs(h.num('Lateral force')) < 1e-9);
ok('centre carries exactly zero yawing moment', Math.abs(h.num('Yawing moment')) < 1e-9);

// symmetry holds however the centre itself is staggered
h.setup({ pattern: 'hex7', cartridge: 'm80', bullet: 'C', sep: 2, lead: -2 });
ok('centre stays balanced when staggered', Math.abs(h.num('Lateral force')) < 1e-9);

h.setup({ pattern: 'hex7', cartridge: 'm80', bullet: 'R1', sep: 2 });
const ringF = h.num('Lateral force');
// F_ring = F_pair (1 + 2 cos 60) = 2 F_pair, when only nearest pairs are in contact
ok('ring bullet carries exactly twice the pair load',
  near(ringF, 2 * pairF, 0.01), ringF.toFixed(3) + ' vs 2x' + pairF.toFixed(3));

// drag is a scalar, so it adds with neighbour count instead of cancelling
h.setup({ pattern: 'pair', cartridge: 'm80', bullet: 'B', sep: 2 });
const cdPair = h.num('Drag change');
h.setup({ pattern: 'hex7', cartridge: 'm80', bullet: 'R1', sep: 2 });
ok('ring drag increment = 3x pair (three neighbours)', near(h.num('Drag change'), 3 * cdPair, 5e-4));
h.setup({ pattern: 'hex7', cartridge: 'm80', bullet: 'C', sep: 2 });
ok('centre drag increment = 6x pair (six neighbours)', near(h.num('Drag change'), 6 * cdPair, 5e-4));

/* ------------------------------------- exactness of the pairwise matrix */
group('Pairwise decomposition is exact');

{
  const S = h.S;
  const fleet = global.__fleetAt(S.sep, S.lead);
  const mx = global.__solveMatrix(fleet, true);
  let worst = 0;
  fleet.forEach((f, i) => {
    let sy = 0, sz = 0;
    mx.cell[i].forEach(c => { if (c) { sy += c.F.Fy; sz += c.F.Fz; } });
    worst = Math.max(worst, Math.abs(Math.hypot(sy, sz) - mx.net[i].mag));
  });
  ok('matrix rows sum to the net force to machine precision', worst < 1e-12,
    'worst residual ' + worst.toExponential(1));
}

/* ------------------------------------------------------------- subsonic */
group('Subsonic — the regime reverses');

h.setup({ pattern: 'pair', cartridge: 'acp45', bullet: 'B', sep: 2 });
ok('a level subsonic pair is pulled together', h.num('Lateral force') < 0);
ok('subsonic pair runs to contact', h.read('Coupling ends at') === 'contact');
ok('no impact pattern is projected past contact', h.read('Pattern growth') === '—');

// the elliptic field reaches upstream: this is impossible above Mach 1
h.setup({ pattern: 'pair', cartridge: 'acp45', bullet: 'B', sep: 2, lead: 3 });
ok('a leading subsonic bullet DOES feel a load (two-way influence)',
  Math.abs(h.num('Lateral force')) > 1e-4, 'F=' + h.num('Lateral force'));

// the field decays smoothly but is never cut off
h.setup({ pattern: 'pair', cartridge: 'acp45', bullet: 'B', sep: 8 });
ok('subsonic coupling never switches off entirely',
  Math.abs(h.num('Lateral force')) > 0, 'F=' + h.num('Lateral force'));

h.setup({ pattern: 'hex7', cartridge: 'acp45', bullet: 'C', sep: 2 });
ok('subsonic cluster centre still balanced', Math.abs(h.num('Lateral force')) < 1e-9);
h.setup({ pattern: 'hex7', cartridge: 'acp45', bullet: 'R1', sep: 2 });
ok('subsonic cluster collapses inward', h.num('Lateral force') < 0);

h.setup({ pattern: 'pair', cartridge: 'blk300', bullet: 'B', sep: 2 });
ok('.300 BLK subsonic attracts', h.num('Lateral force') < 0);

/* --------------------------------------------------------- regime guard */
group('Regime selection and warnings');

h.setup({ pattern: 'pair', cartridge: 'lr40hv', bullet: 'B', sep: 2 });
ok('rimfire high velocity is handled on the supersonic branch', h.num('Lateral force') > 0);
ok('transonic condition raises a warning', h.warnings() > 0, h.warnings() + ' warnings');

h.setup({ pattern: 'pair', cartridge: 'acp45', bullet: 'B', sep: 2 });
ok('subsonic condition raises a warning', h.warnings() > 0);

/* ------------------------------------------------------- numeric anchors */
group('Numeric anchors (will move if the model is retuned)');

h.setup({ pattern: 'pair', cartridge: 'm80', bullet: 'B', sep: 2 });
ok('M80 pair force ~ 3.62 N', near(h.num('Lateral force'), 3.62, 0.05), h.read('Lateral force'));
ok('M80 nose shock angle ~ 35.0 deg', near(h.num('Nose wave angle'), 35.0, 0.3));
h.setup({ pattern: 'hex7', cartridge: 'm80', bullet: 'R1', sep: 2 });
ok('M80 hex divergence ~ 1.74 mrad', near(h.num('Divergence'), 1.74, 0.05), h.read('Divergence'));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

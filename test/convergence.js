/*
 * Convergence study for the free-flight integrator.
 *
 * Reproduces the table in Section 6 of the model note. The trajectory step and
 * surface grid used in the simulator were chosen from this, not assumed, so it
 * is worth rerunning after any change to forcesOn or runTrajectory.
 *
 *   node test/convergence.js
 */
'use strict';
const h = require('./harness.js');

const forcesOn = global.__forcesOn;
const S = global.__S;

// bring the state up with the reference case, then drive the integrator by hand
h.setup({ pattern: 'hex7', cartridge: 'm80', bullet: 'R1', sep: 2 });

function nbody(dt, nx, nth, pattern) {
  const base = global.__fleetAt(S.sep, 0);
  const st = base.map(f => ({ y: f.y, z: f.z, lag: f.lag, cg: f.cg, vy: 0, vz: 0 }));
  const N = st.length;
  let x = 0, steps = 0;
  for (let k = 0; k < 4000; k++) {
    const F = st.map((t, i) => forcesOn(t, st.filter((_, j) => j !== i), S.b, S.fld, S.q, S.d, nx, nth));
    let tot = 0;
    st.forEach((t, i) => {
      t.vy += F[i].Fy / S.mass * dt; t.vz += F[i].Fz / S.mass * dt;
      t.y += t.vy * dt / S.d; t.z += t.vz * dt / S.d;
      tot += Math.abs(F[i].Fy) + Math.abs(F[i].Fz);
    });
    x += S.V * dt; steps++;
    if (tot === 0 && k > 2) break;
  }
  let span = 0;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++)
    span = Math.max(span, Math.hypot(st[i].y - st[j].y, st[i].z - st[j].z));
  const vmax = Math.max(...st.map(t => Math.hypot(t.vy, t.vz)));
  return { x, steps, mrad: vmax / S.V * 1000, span };
}

const cases = [
  [2e-5, 120, 20], [5e-5, 60, 12], [1e-4, 32, 8], [1e-4, 24, 6], [2e-4, 24, 6]
];

console.log('Seven-body cluster, 7.62 M80, 2.0 cal, synchronised\n');
console.log('  step(us)  grid      steps   ends(m)  diverg(mrad)  span(cal)   ms   rel.cost');
const results = [];
for (const [dt, nx, nth] of cases) {
  const t0 = Date.now();
  const r = nbody(dt, nx, nth);
  r.ms = Date.now() - t0;
  results.push(r);
  console.log(
    String(dt * 1e6).padStart(10),
    (nx + 'x' + nth).padEnd(9),
    String(r.steps).padStart(6),
    r.x.toFixed(2).padStart(9),
    r.mrad.toFixed(3).padStart(13),
    r.span.toFixed(2).padStart(10),
    String(r.ms).padStart(6));
}

const ref = results[0];
const chosen = results[2];   // 100 us, 32x8 - the settings the simulator uses
console.log('\nAgainst the finest run:');
console.log('  divergence error at the chosen settings: ' +
  (Math.abs(chosen.mrad - ref.mrad) / ref.mrad * 100).toFixed(2) + ' %');
console.log('  coupling distance error:                 ' +
  (Math.abs(chosen.x - ref.x) / ref.x * 100).toFixed(2) + ' %');
console.log('  speed-up:                                ' +
  (ref.ms / Math.max(1, chosen.ms)).toFixed(0) + 'x');
console.log('\nThe last two rows are rejected: they hold the divergence but lose the');
console.log('coupling distance, the interaction ending in too few steps to resolve.');

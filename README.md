# Bullet Interaction

Aerodynamic coupling between projectiles flying in formation — a reduced-order model and
an interactive bench for exploring it.

When several projectiles leave adjacent barrels together, each flies inside the wave system
radiated by its neighbours. This answers the practical questions: **which way, roughly how
hard, over what distance, and how sensitive to spacing and stagger** — fast enough to sweep
interactively.

It is not a substitute for a Navier–Stokes or Euler solution. Section 11 of the model note
sets out where it should not be trusted, and the bench itself raises a warning banner
whenever the current settings leave the region it can represent.

---

## Contents

| Path | What it is |
|:--|:--|
| `bullet-interaction-sim.html` | The simulator. Single self-contained file — open it in a browser. |
| `BUILDING.md` | How to regenerate everything, plus troubleshooting. |
| `docs/model-note.md` | Model note source. LaTeX maths, Pandoc-flavoured Markdown. |
| `docs/model-note.docx` | Built model note. ~24 pages, 149 native Word equation objects. |
| `tools/build-docx.py` | Rebuilds the `.docx` from the Markdown. |
| `tools/extract-js.py` | Pulls the simulator's JS out for testing. |
| `test/harness.js` | Headless DOM stub so the tests drive the shipped code. |
| `test/regression.js` | 25 checks across both flow regimes. |
| `test/convergence.js` | Step-size and grid study for the trajectory integrator. |

There is deliberately **no second copy of the physics**. The HTML file is the single source
of truth; the tests extract and drive it.

---

## Running it

**The simulator** needs nothing at all — open `bullet-interaction-sim.html` in any modern
browser. No build step, no bundler, no local server. It fetches IBM Plex from Google Fonts,
so offline it falls back to system fonts; everything else works without a connection.

**The tests** need Node 18+:

```
node test/regression.js      # 25 structural and numeric checks
node test/convergence.js     # reproduces the table in Section 6 of the note
```

**Rebuilding the document** needs [Pandoc](https://pandoc.org/installing.html) and Python
3.8+ (`py -3` on Windows):

```
python3 tools/build-docx.py
```

See **[BUILDING.md](BUILDING.md)** for what is source and what is generated, the maths
conventions in the Markdown, and troubleshooting — including why equations come out blank
if you convert the document to PDF through LibreOffice.

---

## The model in brief

Each projectile is reduced to its equivalent cross-sectional area distribution. What that
distribution radiates into the surrounding flow is then sampled over the surface of every
other projectile and integrated for force and moment.

**Supersonically** the wave system is computed from the Whitham F-function, so the full
signature is carried outward: bow shock, expansion over the ogive, recompression at the
tail. Near the body the leading wave is placed on the exact Taylor–Maccoll cone-shock angle
and relaxed toward the Mach angle with distance. This matters more than it sounds — at two
calibres the true bow shock stands about a calibre and a half ahead of where linear theory
puts it, which is the difference between an interaction and none at all.

**Subsonically** the equation changes type from hyperbolic to elliptic. There is no Mach
cone and no shock, so the F-function machinery has nothing to work with; a
Prandtl–Glauert-corrected source-line formulation replaces it. Its kernel turns out to be
the analytic continuation of the supersonic one — the same expression with β² → −β<sub>s</sub>²,
the square root moving from the light cone to an ordinary Euclidean distance. The two
regimes are one formulation evaluated on either side of Mach 1.

---

## What comes out

**Supersonic influence is one-way.** The zone of influence is the downstream Mach cone, so
a projectile can only be disturbed by neighbours level with it or ahead of it. A trailing
projectile is aerodynamically invisible to the one in front. Influence propagates strictly
front to back and the interaction matrix is triangular.

**The sign depends on stagger.** Level, a supersonic pair is pushed apart. Trailing by about
four calibres, it is pulled together, the rear projectile then sitting in its neighbour's
expansion field. This is corroborated qualitatively by Friedman and Cohen (NACA TN 3345,
1954), who found the same favourable/unfavourable split for pairs of minimum-drag bodies.

**The coupling is brief but consequential.** For a 7.62 mm pair at two calibres it is over
within about three metres of the muzzle — but each projectile leaves with roughly 0.9 mrad
of divergence, some 9 cm at 100 m.

**The hexagonal cluster admits exact results.** Because the surface loading is linear in the
incident field, the total force decomposes *exactly* into pairwise contributions. Three
consequences follow in closed form and are used as tests rather than reported as findings:

- the centre projectile carries **exactly zero** net force and moment, six unit vectors at
  60° summing to zero;
- a ring projectile carries **exactly twice** the isolated-pair load, since
  *F*(1 + 2 cos 60°) = 2*F*;
- drag increments **add with neighbour count**, giving the centre twice the ring's
  reduction.

**That balance is a knife edge.** Staggering one ring projectile by half a calibre puts 32%
of a ring load onto the centre; past one calibre it saturates at exactly the pair value,
directed at the gap, because the centre falls outside that projectile's Mach cone. Half a
calibre is 3.9 mm — **4.6 microseconds** of firing-time difference at 851 m/s. Simultaneity
to a few microseconds is what separates an unloaded centre projectile from one carrying
half its neighbours' load.

**Subsonic behaviour reverses on all counts.** The gap acts as a venturi, so a level pair is
drawn *together*. The coupling never switches off — the field decays smoothly instead of
ending when a wave sweeps past the base — so the gap closes, the force grows as it closes,
and every subsonic pair tested runs to contact. And influence is two-way: a projectile three
calibres *in front* of its neighbour still carries a measurable load, which cannot happen
above Mach 1.

---

## Limitations worth knowing before you trust a number

- **Amplitudes are optimistic in the near field.** At one to three calibres the field point
  is only two to six body radii out. Signs and trends are considerably more trustworthy
  than magnitudes; assume perhaps 20–40% high.
- **The transonic band, roughly Mach 0.8 to 1.2, is not covered by either branch.** From
  below, the Prandtl–Glauert amplitudes diverge; from above, wave angles lie almost across
  the flow. The real obstacle is physical rather than algebraic — a transonic projectile
  carries embedded supersonic pockets terminated by shocks that neither formulation
  contains. A good deal of practical ammunition lives here, .22 LR standard velocity for
  its whole flight.
- **The wake is faked.** The base region is replaced by a smooth closing body, so anything
  staggered beyond about four calibres is qualitative only.
- **Yaw is diagnosed, not fed back.** The load lands well aft of the centre of gravity, and
  on a spin-stabilised projectile that precesses rather than tipping. The estimated
  aerodynamic jump is often comparable to the direct force and acts *out of the plane of the
  formation* — but it is reported, not integrated, so predicted impact patterns are a lower
  bound.
- **Shock-on-shock is not resolved.** Where two bow shocks intersect, which is exactly what
  happens on the symmetry plane of a close synchronised pair, superposition and a reflection
  factor stand in for a solution. Mach reflection is not captured.
- **A reported contact is not a collision prediction.** Long before contact the
  linearisation has failed and the force diverges as the gap shuts. Read it as: the trend is
  convergent and fast.

---

## Where to take it next

Ranked roughly by how much each would change the answers: Euler CFD at two or three
representative points; six-degree-of-freedom coupling so induced yaw is integrated rather
than estimated; a real wake treatment; transonic coverage; measurement of achievable
firing-time scatter; and a two-barrel spark-shadowgraph correlation. Section 12 of the model
note expands on each.

---

## References

The model note carries the full list. The load-bearing ones are Whitham (1952) for the
F-function, Taylor and Maccoll (1933) for conical flow, Ward (1955) and Ashley and Landahl
(1965) for linearised slender-body theory, Friedman and Cohen (NACA TN 3345, 1954) for
multi-body supersonic interference, Schmidt and Shear (1978) for the closely analogous
sabot-discard problem, and McCoy (1999) and Murphy (1963) for the exterior-ballistics side.

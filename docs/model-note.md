---
title: "Wave-Borne Interaction Between Projectiles Flying in Formation at Supersonic Speed"
subtitle: "Model formulation, assumptions, numerical implementation and validity envelope for the Interaction Bench"
date: "14 August 2026"
lang: en-GB
---

# Purpose and scope

Two or more projectiles leaving adjacent barrels simultaneously fly close enough that
each sits inside the wave system radiated by its neighbours. This note documents a
reduced-order aerodynamic model that estimates the resulting transverse force, yawing
moment and axial force on every projectile in the formation, and the free-flight
divergence that follows.

The model is deliberately cheap. It is intended to answer questions of the form *which
way, roughly how hard, over what distance, and how sensitive is it to spacing and
stagger* fast enough to be swept interactively. It is not a substitute for a
Navier–Stokes or Euler solution, and Section 11 sets out where it should not be trusted.

The immediate question motivating the work is a pair of rifle bullets travelling in
parallel with their axes separated by about two calibres: are they pushed apart or
drawn together, and does the answer change when one leads the other. The model extends
without modification to arbitrary numbers of projectiles in arbitrary transverse
patterns with arbitrary axial stagger.

# Nomenclature

| Symbol | Meaning | Units |
|:--|:--|:--|
| a~∞~ | Free-stream speed of sound | m s^−1^ |
| A~ref~ | Reference area, πd²/4 | m² |
| C~p~ | Pressure coefficient | — |
| C~Nα~ | Normal-force curve slope | rad^−1^ |
| d | Projectile calibre (maximum body diameter) | m |
| F(τ) | Whitham F-function | (length)^1/2^ |
| F~x~, F~y~, F~z~ | Induced force components, body frame | N |
| F~lat~ | Induced force resolved outward from nearest neighbour | N |
| F~jump~ | Aerodynamic jump force arising from induced yaw | N |
| F~1~ | Force between one isolated pair at the nominal spacing | N |
| F~ij~ | Force on projectile i due to projectile j alone | N |
| D(X) | Width of the impact pattern at range X | m |
| n~c~ | Number of neighbours in aerodynamic contact | — |
| N | Number of projectiles in the formation | — |
| û~k~ | Unit vector from the centre toward ring position k | — |
| I~x~, I~t~ | Axial and transverse moments of inertia | kg m² |
| k | Near-field wave-angle relaxation exponent | — |
| L | Projectile overall length | calibres |
| L~n~, L~bt~, L~w~ | Ogive, boat-tail and wake-closure lengths | calibres |
| m | Projectile mass | kg |
| M | Free-stream Mach number | — |
| M~lat~ | Yawing moment resolved about the transverse axis | N m |
| n~t~ | Rifling twist, axial distance per turn | m |
| p | Axial spin rate | rad s^−1^ |
| p~∞~ | Free-stream static pressure | Pa |
| q~∞~ | Free-stream dynamic pressure, ½ρ~∞~V² | Pa |
| r(x) | Local body radius | calibres |
| R | Maximum body radius, = 0.5 calibre | calibres |
| s | Transverse spacing between projectile axes | calibres |
| S(x) | Cross-sectional area distribution | calibres² |
| V | Flight speed | m s^−1^ |
| x~c~ | Distance from the muzzle at which coupling ceases | m |
| x~cg~ | Centre of gravity, measured aft from the tip | calibres |
| α~ind~ | Induced angle of attack | rad |
| β | Prandtl–Glauert parameter, √(M²−1) | — |
| β~eff~ | Effective wave-angle parameter | — |
| β~s~ | Prandtl–Glauert parameter, √(1−M²), subsonic | — |
| γ | Ratio of specific heats, taken as 1.4 | — |
| δ~t~ | Ogive tip half-angle | rad |
| θ | Azimuth about the body axis | rad |
| θ~c~ | Nose shock wave angle | rad |
| θ~s~ | Trial oblique shock angle | rad |
| μ | Mach angle, arcsin(1/M) | rad |
| ϱ | Radial distance from a neighbouring body's axis | calibres |
| ρ~o~ | Tangent-ogive generating radius | calibres |
| ρ~∞~ | Free-stream density | kg m^−3^ |
| τ | Whitham characteristic coordinate | calibres |
| φ | Boat-tail angle | rad |
| χ | Illumination factor | — |
| ϑ~div~ | Divergence half-angle | rad |
| Ω~p~ | Gyroscopic precession rate | rad s^−1^ |

Unless stated otherwise, all lengths in the formulation are non-dimensionalised by the
calibre d, so that R = 0.5 and the body occupies 0 ≤ x ≤ L. Equations throughout are
Word equation objects and may be edited with the built-in equation editor; the table of
contents is a field, so it will populate on first opening in Word, or on pressing F9.

Unless stated otherwise, all lengths in the formulation are non-dimensionalised by the
calibre $d$, so that R = 0.5 and the body occupies $0 \le x \le L$.

# Physical mechanisms

Four distinct mechanisms act, and they do not all have the same sign.

**Bow-shock impingement.** Each projectile stands a bow shock. Where that shock crosses
a neighbour's surface the local static pressure rises, pushing that surface away from
the source. This is a *repulsive* contribution, and it is the dominant one when the
projectiles are level or nearly level.

**Expansion-field immersion.** Behind the shock, the flow expands over the ogive
shoulder and again over the boat-tail, and the static pressure in that region falls
below ambient. A neighbour whose surface lies in the expansion region is *sucked*
toward the source. Whether a given surface sees compression or expansion depends
entirely on where it sits along the neighbour's signature, and therefore on the axial
stagger.

**Tail recompression.** The signature closes with a recompression as the flow turns back
to the free-stream direction behind the base. A projectile trailing far enough to sit in
that region is pushed away again. This is the least reliable part of the present model,
because the real recompression is governed by the viscous near-wake.

**Wake immersion and drag modification.** The axial component of the induced load
changes the drag of the affected projectile, so a formation does not merely disperse
laterally, it also loses axial synchronisation. This is reported by the model but is not
fed back into the trajectory.

Superimposed on all of these is the fact that the transverse load is applied away from
the centre of gravity, so it produces a yawing moment. On a spin-stabilised projectile
this does not simply rotate the nose; it precesses it about the velocity vector, which
generates an angle of attack at right angles to the applied moment and hence an
aerodynamic force out of the plane of the formation. Section 5.7 addresses this.

## The one-way nature of supersonic influence

The single most important structural feature of the problem is that in steady
supersonic flow no disturbance propagates upstream. The zone of influence of a body is
the downstream Mach cone from its nose. Consequently:

> A projectile can be disturbed only by neighbours that are level with it or ahead of
> it. A trailing projectile is aerodynamically invisible to the one in front.

This is exact within the model's inviscid steady framework and is not an approximation.
It means that in a formation, influence propagates strictly from front to back, and that
the interaction matrix is triangular under an ordering by axial position. It also means
that a projectile can be moved forward until it escapes its neighbour's Mach cone
entirely, at which point the coupling vanishes discontinuously.

# Assumptions

The model rests on the following, listed roughly in order of decreasing safety.

**A1 — Steady flow in the projectile frame.** Transients associated with muzzle blast,
sabot or case separation, and the starting process are excluded. The formation is assumed
already established and flying at constant speed.

**A2 — Inviscid, non-heat-conducting, calorically perfect air**, γ = 1.4. Boundary
layers, skin friction and shock/boundary-layer interaction are absent.

**A3 — The flow is either clearly supersonic or clearly subsonic.** Two formulations
are provided, selected on Mach number, and Section 5.10 sets out the subsonic one. Each
is a linearisation about a uniform stream, and neither is valid in the transonic band
roughly between Mach 0.8 and 1.2, where the real flow contains embedded supersonic
pockets terminated by shocks that neither formulation represents. In practice the
supersonic branch wants M ≳ 1.3 and the subsonic branch M ≲ 0.8.

**A4 — Slender bodies of revolution at zero incidence.** Each projectile is represented
by its cross-sectional area distribution $S(x)$. Fins, cannelures, driving bands, rifling
engraving and base cavities are ignored. The projectiles are assumed to fly with their
axes parallel to the free stream.

**A5 — Linearised wave propagation.** The disturbance radiated by each body is computed
from linearised supersonic slender-body theory in its Whitham F-function form. Amplitudes
therefore scale as ϱ^−1/2^, shocks are not fitted, and nonlinear steepening,
coalescence and the transition to the ϱ^−3/4^ N-wave decay are omitted.

**A6 — Superposition.** The disturbance fields of multiple bodies are added linearly.
Shock–shock intersection, Mach reflection and the associated slip surfaces are not
resolved.

**A7 — Local interference factor in place of an interference solution.** Supersonically,
where a wave meets a solid surface the surface pressure is taken as the incident
perturbation multiplied by a factor between one and two depending on incidence angle
(Section 5.5), rather than by solving the reflected wave system. Subsonically there is no
wave to reflect and the factor is a uniform two, from slender-body cross-flow theory: one
part pressure-gradient buoyancy, one part blockage of the induced cross-flow by a circular
section. In neither case is the mutual interference solved.

**A8 — Prescribed near-field wave-front geometry.** Because linear theory places the
leading wave on the Mach cone, which is materially aft of the true bow shock in the near
field, the wave front is instead placed on the exact conical shock angle at the body and
relaxed toward the Mach angle with distance (Section 5.4). The relaxation exponent is an
empirical parameter.

**A9 — Wake represented as a smooth closing body.** The base and near-wake are replaced
by a virtual afterbody whose area falls smoothly to zero over a prescribed length $L_w$.
This produces a tail recompression of approximately the right character but not the
right detail, and there is no base drag, no recirculation and no shear layer.

**A10 — Rigid, non-deforming projectiles with fixed axial spacing.** Stagger is held
constant during a trajectory integration even though the model itself predicts a
differential drag that would change it.

**A11 — Yaw is diagnosed, not fed back.** The induced yaw estimated in Section 5.7 is
not used to recompute the flow field or the loads. The estimate is first-order and linear
in the applied moment, and is invalid once the implied angle is large.

**A12 — Withdrawn.** Earlier versions of this model assumed the formation expanded
self-similarly, reducing free flight to a single scalar degree of freedom. That
assumption was exact for a pair but became untenable for the seven-body cluster of
Section 9, where staggering any one projectile destroys the symmetry it relied on. The
transverse equations of motion are now integrated directly for every projectile
(Section 5.8), so the formation is free to distort. The assumption is recorded here
rather than deleted so that results produced under it remain traceable.

**A13 — Transverse motion only.** During a trajectory integration each projectile is
free to move in the plane normal to the line of flight, but axial positions are frozen.
The model computes a drag increment for every projectile and therefore predicts that
stagger will change, but that prediction is not fed back.

# Model formulation

## Body geometry

Each projectile is a body of revolution consisting of a tangent ogive, a cylindrical
section and an optional conical boat-tail. The generating radius of a tangent ogive of
nose length $L_n$ meeting a cylinder of radius $R$ is

$$\rho_o = \frac{R^{2} + L_n^{2}}{2R}$$

and the profile over the ogive is

$$r(x) = \sqrt{\rho_o^{2} - \left(L_n - x\right)^{2}} + R - \rho_o , \qquad 0 \le x \le L_n .$$

The half-angle of the tangent at the tip, which governs the strength of the nose shock,
follows as

$$\delta_t = \arcsin\!\left(\frac{L_n}{\rho_o}\right) .$$

Aft of the ogive the radius is constant at $R$ until the start of the boat-tail at
$x_{bt} = L - L_{bt}$, over which

$$r(x) = R - \left(x - x_{bt}\right)\tan\varphi , \qquad x_{bt} \le x \le L ,$$

with $\varphi$ the boat-tail angle. The cross-sectional area distribution is
$S(x) = \pi r(x)^{2}$.

## Wake closure

The area distribution must close for the F-function integral to represent a physically
sensible signature. Following assumption A9, a virtual afterbody carries the base area
$S_b = \pi r(L)^{2}$ smoothly to zero over a length $L_w$ using a cubic smoothstep, which
has zero slope at both ends and therefore introduces no spurious discontinuity in $S'$:

$$S(x) = S_b\left[1 - 3t^{2} + 2t^{3}\right], \qquad t = \frac{x - L}{L_w}, \qquad 0 \le t \le 1 .$$

## The radiated wave field

For a slender body of revolution in linearised supersonic flow, the disturbance at
radial distance $\varrho$ from the axis is governed by the Whitham F-function

$$F(\tau) = \frac{1}{2\pi}\int_{0}^{\tau} \frac{S''(\xi)}{\sqrt{\tau - \xi}}\, \mathrm{d}\xi ,$$

in terms of which the static-pressure perturbation is

$$\frac{\Delta p}{p_\infty} = \frac{\gamma M^{2}}{\sqrt{2\beta}} \cdot \frac{F(\tau)}{\sqrt{\varrho}} , \qquad \beta = \sqrt{M^{2}-1} .$$

Dividing by the dynamic pressure $q_\infty = \tfrac{1}{2}\gamma p_\infty M^{2}$ gives the
form used throughout the implementation,

$$C_p\!\left(x,\varrho\right) = \sqrt{\frac{2}{\beta}} \cdot \frac{F(\tau)}{\sqrt{\varrho}} ,$$

which is dimensionless provided $\tau$ and $\varrho$ are expressed in the same length
units as those used to form $S(x)$. The characteristic coordinate $\tau$ labels which
part of the signature has arrived, and in strict linear theory

$$\tau = x - \beta\varrho .$$

The field vanishes identically for $\tau \le 0$; this is the analytical expression of the
one-way influence property discussed in Section 3.1.

Because $S''$ appears under the integral, the signature is generated by *changes* in the
rate of area growth. The nose produces a positive lobe, the ogive–cylinder shoulder and
the boat-tail produce negative lobes, and the wake closure produces the final positive
recompression. This is what allows the sign of the interaction to reverse with stagger.

## Near-field wave-front geometry

Equation for $\tau$ above places the head of the disturbance on the Mach cone. In the far
field this is correct, but at the separations of interest here — one to three calibres —
it is materially wrong, because the true bow shock stands appreciably ahead of the Mach
cone. The error is not academic: at M = 2.5 with a 22.6° tip half-angle, the Mach cone
reaches two calibres off axis some 4.6 calibres downstream of the tip, whereas the true
shock does so at about 2.9 calibres. For a projectile 3.9 calibres long that is the
difference between an interaction and none at all.

The nose shock angle $\theta_c$ is therefore obtained exactly, from the Taylor–Maccoll
equation for conical flow. With velocity components non-dimensionalised by the maximum
attainable speed, and writing $V_\theta = \mathrm{d}V_r/\mathrm{d}\theta$, the governing
equation may be arranged as

$$\frac{\mathrm{d}V_\theta}{\mathrm{d}\theta} = \frac{V_r V_\theta^{2} - A\left(2V_r + V_\theta\cot\theta\right)}{A - V_\theta^{2}} , \qquad A = \frac{\gamma-1}{2}\left(1 - V_r^{2} - V_\theta^{2}\right) .$$

The integration starts immediately behind an oblique shock of assumed angle $\theta_s$,
whose flow deflection follows from

$$\tan\delta = 2\cot\theta_s \cdot \frac{M^{2}\sin^{2}\theta_s - 1}{M^{2}\left(\gamma + \cos 2\theta_s\right) + 2} ,$$

with downstream Mach number obtained from the normal-shock relation applied to the
normal component,

$$M_{n2}^{2} = \frac{1 + \tfrac{1}{2}\left(\gamma-1\right)M_{n1}^{2}}{\gamma M_{n1}^{2} - \tfrac{1}{2}\left(\gamma-1\right)} , \qquad M_2 = \frac{M_{n2}}{\sin\left(\theta_s - \delta\right)} ,$$

and the corresponding non-dimensional speed

$$\frac{V}{V_\mathrm{max}} = \left[1 + \frac{2}{\left(\gamma-1\right)M_2^{2}}\right]^{-1/2} .$$

The Taylor–Maccoll equation is integrated inward in $\theta$ until $V_\theta = 0$, which
locates the cone surface, and $\theta_s$ is iterated by bisection until the resulting cone
half-angle matches $\delta_t$.

Writing $\beta_c = \cot\theta_c$ for the corresponding wave-angle parameter, the effective
parameter used in place of $\beta$ is blended from the exact value at the body to the
Mach value far away,

$$\beta_\mathrm{eff}\!\left(\varrho\right) = \beta + \left(\beta_c - \beta\right)\left(\frac{r_0}{\varrho}\right)^{\!k} , \qquad \varrho > r_0 = R ,$$

with $\beta_\mathrm{eff} = \beta_c$ for $\varrho \le r_0$. The characteristic coordinate
actually evaluated is therefore

$$\tau = x - \beta_\mathrm{eff}\!\left(\varrho\right)\varrho .$$

The exponent $k$ is an empirical relaxation parameter, defaulting to 0.6; it is exposed
as a control precisely because it is not derived.

**Detached shocks.** A blunt nose may demand a deflection greater than the flow can turn
through, in which case no attached conical solution exists. A .22 rimfire round-nose
bullet, whose tangent-ogive tip half-angle exceeds 75°, is detached at every Mach number
of practical interest. In that case $\theta_c$ is taken as the shock angle at the maximum
attainable deflection, which is the steepest wave the conical solution admits. This is a
stand-in, not a solution: a genuinely detached bow shock stands off ahead of the body and
is normal to the flow on the centreline, so it is *stronger* and *further forward* than
the substitute. The model consequently understates the interaction for blunt projectiles.
Reverting to the Mach angle in this case, which would be the naive fallback, is markedly
worse, since it would place a stronger wave further aft than a weaker one.

## Surface loading

Consider a target projectile with its nose at axial station $x_T$ and its axis at
transverse position $(y_T, z_T)$. A point on its surface at station $x$ and azimuth
$\theta$ lies at

$$\mathbf{X} = \left(x_T + x,\; y_T + r(x)\cos\theta,\; z_T + r(x)\sin\theta\right) .$$

For each neighbouring projectile the radial distance from that neighbour's axis and the
corresponding incident pressure coefficient are evaluated from the field of Section 5.3.
The outward unit normal of the target surface is

$$\hat{\mathbf{n}}_b = \frac{\left(-r'(x),\; \cos\theta,\; \sin\theta\right)}{\sqrt{1 + r'(x)^{2}}} ,$$

and the local direction of wave propagation, outward from the source axis and swept
forward through the Mach angle, is

$$\hat{\mathbf{w}} = \left(-\sin\mu,\; \cos\mu\,\frac{\Delta y}{\varrho},\; \cos\mu\,\frac{\Delta z}{\varrho}\right) .$$

The illumination factor is the cosine of incidence, clipped at zero,

$$\chi = \max\left(0,\; -\hat{\mathbf{n}}_b \cdot \hat{\mathbf{w}}\right) ,$$

and the surface pressure coefficient is taken as

$$C_{p,\mathrm{loc}} = \left(1 + \chi\right) \sum_{j \ne T} C_{p,\mathrm{inc}}^{(j)} .$$

The construction deserves comment. The baseline unit coefficient represents the fact that
a body immersed in a non-uniform pressure field experiences a net force from the gradient
alone, irrespective of reflection — the aerodynamic analogue of buoyancy. The additional
term, up to a further unit on a surface facing the wave squarely, represents reflection,
whose weak-wave limit approximately doubles the surface overpressure. On a shadowed
surface the factor returns to unity rather than zero, which retains the gradient
contribution while suppressing the reflection contribution. This is assumption A7 and it
is the crudest element of the model.

## Force and moment integration

With $q_\infty$ the free-stream dynamic pressure and lengths restored to metres by
factors of $d$, the induced loads follow from integration over the wetted surface:

$$F_y = -q_\infty d^{2} \int_{0}^{L}\!\!\int_{0}^{2\pi} C_{p,\mathrm{loc}}\,\cos\theta\; r(x)\, \mathrm{d}\theta\, \mathrm{d}x ,$$

$$F_z = -q_\infty d^{2} \int_{0}^{L}\!\!\int_{0}^{2\pi} C_{p,\mathrm{loc}}\,\sin\theta\; r(x)\, \mathrm{d}\theta\, \mathrm{d}x ,$$

$$F_x = \;\;\, q_\infty d^{2} \int_{0}^{L}\!\!\int_{0}^{2\pi} C_{p,\mathrm{loc}}\; r'(x)\, r(x)\, \mathrm{d}\theta\, \mathrm{d}x ,$$

$$M_z = -q_\infty d^{3} \int_{0}^{L}\!\!\int_{0}^{2\pi} C_{p,\mathrm{loc}}\,\cos\theta\,\left(x_{cg} - x\right) r(x)\, \mathrm{d}\theta\, \mathrm{d}x .$$

The axial integrand carries $r'(x)$ because the axial projection of the surface normal is
$-r'/\sqrt{1+r'^{2}}$ while the element of area carries a compensating
$\sqrt{1+r'^{2}}$. The induced drag increment is reported as
$\Delta C_D = F_x / \left(q_\infty A_\mathrm{ref}\right)$.

For reporting, the transverse load is resolved along the direction of the nearest
neighbour. With $\hat{\mathbf{n}}$ the unit vector from the target toward that neighbour,

$$F_\mathrm{lat} = -\left(F_y n_y + F_z n_z\right) ,$$

so that $F_\mathrm{lat} > 0$ denotes repulsion and $F_\mathrm{lat} < 0$ attraction. The
moment $M_\mathrm{lat}$ is resolved identically, with positive values denoting a nose-out
moment.

## Gyroscopic response and aerodynamic jump

The transverse load acts well aft of the centre of gravity, so $M_\mathrm{lat}$ is
generally not small. For a spin-stabilised projectile the response to a steady transverse
moment is precession rather than rotation. With axial spin

$$p = \frac{2\pi V}{n_t}$$

and axial inertia $I_x$, the precession rate is

$$\Omega_p = \frac{M_\mathrm{lat}}{I_x\, p} .$$

Over a coupling duration $\Delta t = x_c / V$, where $x_c$ is the distance from the muzzle
at which the coupling ceases (Section 5.8), the accumulated angle of attack is estimated
as

$$\alpha_\mathrm{ind} \approx \left|\Omega_p\right| \Delta t ,$$

and the resulting transverse aerodynamic force, which acts at right angles to the plane
containing the applied moment, as

$$F_\mathrm{jump} \approx C_{N\alpha}\, \alpha_\mathrm{ind}\, q_\infty A_\mathrm{ref} , \qquad C_{N\alpha} \approx 2 + 0.3\,\frac{L}{d} .$$

Two points follow. First, $F_\mathrm{jump}$ is frequently of the same order as the direct
transverse force or larger, so the yaw pathway is not a secondary correction. Second, it
acts out of the plane of the formation: a horizontally disposed pair disperses vertically
as well as horizontally.

This estimate is linear and assumes the moment persists at constant magnitude throughout
$\Delta t$. It is a diagnostic of susceptibility rather than a prediction. Where it
returns an angle greater than a few degrees the linear assumption has failed and the
correct statement is only that the perturbation is not small. Light, slowly spun
projectiles — rimfire in particular — have little angular momentum with which to resist a
transverse moment and are far more readily upset than heavier centrefire bullets even
when the force acting on them is smaller.

## Free-flight separation

Each projectile carries a transverse position and velocity, and these are integrated
directly. Writing the transverse position of projectile *i* as
$\mathbf{y}_i = \left(y_i, z_i\right)$ and the induced transverse force acting on it as
$\mathbf{F}_i$, which depends on the instantaneous configuration of the whole formation,

$$m\,\frac{\mathrm{d}^{2}\mathbf{y}_i}{\mathrm{d}t^{2}} = \mathbf{F}_i\!\left(\mathbf{y}_1,\ldots,\mathbf{y}_N\right) , \qquad \frac{\mathrm{d}x}{\mathrm{d}t} = V .$$

The loads are recomputed at every step, so the coupling weakens as the projectiles
separate and the integration is self-terminating in the repulsive case. Because the
disturbance field is identically zero outside the Mach cone, the end of the interaction
is detected exactly, by testing whether every induced load has become zero, rather than
by comparing against a small threshold. The distance at which this occurs is denoted
$x_c$.

Beyond $x_c$ each projectile coasts on the transverse velocity it has acquired, so its
position at range $X$ is

$$\mathbf{y}_i\!\left(X\right) = \mathbf{y}_i\!\left(x_c\right) + \mathbf{v}_{\perp,i}\,\frac{X - x_c}{V} ,$$

from which the impact pattern follows directly. The divergence half-angle of an
individual projectile and the pattern width are

$$\vartheta_{\mathrm{div},i} = \frac{\left|\mathbf{v}_{\perp,i}\right|}{V} , \qquad D\!\left(X\right) = \max_{i,j}\left|\mathbf{y}_i\!\left(X\right) - \mathbf{y}_j\!\left(X\right)\right| .$$

The pattern growth factor quoted in the results is $D(X)/D(0)$.

## Decomposition into pairwise loads

The surface pressure of Section 5.5 is the incident field multiplied by an illumination
factor that depends only on geometry, never on the field itself. The loading is therefore
strictly linear in the incident disturbance, and since the disturbances superpose under
assumption A6, the total force on projectile *i* separates exactly into contributions
from each neighbour taken one at a time:

$$\mathbf{F}_i = \sum_{j \ne i} \mathbf{F}_{ij} .$$

This is an identity within the model, not an approximation, and it is what makes a
pairwise force matrix meaningful. It is convenient to resolve each contribution along the
line joining the two axes,

$$F_{ij}^{\parallel} = \mathbf{F}_{ij} \cdot \frac{\mathbf{y}_i - \mathbf{y}_j}{\left|\mathbf{y}_i - \mathbf{y}_j\right|} ,$$

so that a positive value means projectile *i* is pushed away from projectile *j*. Note
that $\mathbf{F}_{ij} \ne -\mathbf{F}_{ji}$ in general: the interaction obeys no
reciprocity, because a projectile ahead of its neighbour is unaffected by it while
exerting a load on it. The matrix is triangular under an ordering by axial position.

## The subsonic formulation

Below Mach 1 the linearised equation changes type, from hyperbolic to elliptic:

$$\left(1 - M^{2}\right)\phi_{xx} + \phi_{yy} + \phi_{zz} = 0 , \qquad \beta_s = \sqrt{1 - M^{2}} .$$

Three consequences follow immediately, and they matter more than the change of algebra.
There is no Mach cone and no shock. The disturbance from every projectile reaches every
point of the flow, upstream as well as downstream, so the one-way influence property of
Section 3.1 disappears entirely and a projectile in front is no longer immune to the one
behind it: the interaction matrix of Section 5.9 is full rather than triangular. And the
coupling has no cut-off — the field decays smoothly with distance instead of ending
abruptly when a wave sweeps past the base.

Each body is represented by the same equivalent area distribution used throughout, now as
a line of sources of strength $m(x) = U S'(x)$ along its axis. With compressibility carried
by the Prandtl–Glauert transformation, the perturbation potential is

$$\phi\!\left(x,\varrho\right) = -\frac{U}{4\pi}\int_{0}^{L+L_w} \frac{S'(\xi)\, \mathrm{d}\xi}{\sqrt{\left(x-\xi\right)^{2} + \beta_s^{2}\varrho^{2}}} ,$$

and differentiating along the axis gives the pressure coefficient in the linear
approximation $C_p = -2u/U$:

$$C_p\!\left(x,\varrho\right) = -\frac{1}{2\pi}\int_{0}^{L+L_w} \frac{S'(\xi)\left(x-\xi\right)\, \mathrm{d}\xi}{\left[\left(x-\xi\right)^{2} + \beta_s^{2}\varrho^{2}\right]^{3/2}} .$$

This kernel is the analytic continuation of the supersonic one: the same expression with
$\beta^{2}$ replaced by $-\beta_s^{2}$, the square root moving from the light cone to a
Euclidean distance. The two regimes are one formulation evaluated on either side of Mach
one, which is why they share a geometry description, a wake closure and a load
integration.

**The sign reverses.** Since a closed body has no net source strength, its far field is a
streamwise doublet, and abeam of such a doublet the flow is *accelerated*. Alongside a body
$C_p$ is therefore negative: the gap between two projectiles behaves as a venturi, the
static pressure there falls, and the projectiles are drawn together. Ahead of the nose and
behind the tail the sign is positive, those being stagnation regions. The consequence is
that a subsonic pair flying level attracts, while a sufficiently staggered pair, with one
nose sitting in the other's stagnation field, repels. This is the opposite of the
supersonic behaviour in the level case and it is the single most important practical
difference between the regimes.

**No termination.** Because the field never becomes exactly zero, the free-flight
integration of Section 5.8 cannot use the exact-zero test. The interaction is instead
declared over when the total induced load has fallen below a small fraction of its initial
value, and flagged as unterminated if that never happens within the modelled flight. In the
attractive case it never does: the projectiles close, the force grows as they close, and
the process runs away to contact. The model has nothing to say about what happens at
contact, and its reported force diverges as the gap shuts, so a contact result should be
read as *the trend is convergent and fast*, not as a collision prediction.

# Numerical implementation

**Area distribution.** $S(x)$ is sampled on 560 uniform panels spanning $0 \le x \le L + L_w$.
The second derivative $S''$ is formed by central differences and passed through a single
$\left(\tfrac{1}{4}, \tfrac{1}{2}, \tfrac{1}{4}\right)$ smoothing pass to limit the spikes
produced by the slope discontinuities at the ogive–cylinder and cylinder–boat-tail
junctions.

**F-function.** The integrable inverse-square-root singularity at $\xi = \tau$ is handled
analytically rather than by quadrature. Taking $S''$ piecewise constant on each panel
$\left[x_i, x_{i+1}\right]$ and using
$\int \left(\tau - \xi\right)^{-1/2}\mathrm{d}\xi = -2\sqrt{\tau-\xi}$ gives

$$F(\tau) = \frac{1}{\pi}\sum_{i} S''_i \left[\sqrt{\left(\tau - x_i\right)_+} - \sqrt{\left(\tau - x_{i+1}\right)_+}\right] ,$$

where $\left(\cdot\right)_+$ denotes the positive part. $F$ is tabulated once per geometry
on 1100 points and interpolated linearly thereafter.

**Wave-angle table.** $\beta_\mathrm{eff}$ is evaluated of order 10^6^ times per
redraw, so the fractional power is precomputed on a 1024-point table laid out uniformly in
$\sqrt{\varrho}$ out to sixty calibres, which concentrates resolution where the angle
varies fastest.

**Taylor–Maccoll.** The conical flow equation is integrated by fourth-order Runge–Kutta on
400 steps in $\theta$, wrapped in a 48-iteration bisection on the shock angle. When no
attached solution exists, a 120-point scan locates the maximum-deflection shock angle.
The solution is recomputed only when Mach number or nose geometry changes.

**Load integration.** The surface integrals use 260 axial stations and 32 azimuthal
stations by midpoint rule, reduced to 80 and 12 for parameter sweeps where only the trend
is required.

**Trajectory.** The transverse equations of motion are advanced by semi-implicit Euler
with a fixed step of 100 µs, the loads being recomputed at every step on a reduced surface
grid of 32 axial by 8 azimuthal stations, and the integration terminating when every
induced load has become exactly zero or after 250 steps. The step size and surface grid
were selected from a convergence study rather than assumed; against a reference run at
20 µs on a 120 by 20 grid, which costs some fifty times as much, the settings adopted
reproduce the divergence of the seven-body cluster to within 0.1 per cent and the coupling
distance to within one per cent:

| Step (µs) | Surface grid | Steps taken | Coupling ends (m) | Divergence (mrad) | Relative cost |
|--:|:--|--:|--:|--:|--:|
| 20 | 120 × 20 | 171 | 2.91 | 1.734 | 49 |
| 50 | 60 × 12 | 67 | 2.85 | 1.734 | 5.5 |
| 100 | 32 × 8 | 34 | 2.89 | 1.736 | 1.0 |
| 100 | 24 × 6 | 30 | 2.55 | 1.716 | 0.5 |
| 200 | 24 × 6 | 15 | 2.55 | 1.710 | 0.25 |

The coarser settings in the last two rows are rejected: they preserve the divergence but
lose the coupling distance, because the interaction ends within too few steps to resolve.

**Subsonic field.** The source-line integral of Section 5.10 has no closed form and
cannot be evaluated per sample, being an $O(n)$ sum over the area panels where the
supersonic F-function is a single table lookup. It is therefore tabulated once per
parameter change on a 260 by 88 grid in $\left(x, \varrho\right)$, spanning nine calibres
upstream of the nose to nine aft of the wake closure and out to forty-five calibres
laterally, with the radial axis laid out uniformly in $\sqrt{\varrho}$, and interpolated
bilinearly thereafter.

**Pairwise matrix.** The force matrix of Section 5.9 is assembled from $N(N-1)$
single-neighbour evaluations on a 200 by 24 grid. Since the decomposition is exact, the
row sums provide a continuous check on the combined solution.

# Verification

The implementation has been checked against the following.

**Symmetry.** A synchronised pair returns equal and opposite transverse forces to within
rounding. The middle projectile of a symmetric row of three returns zero net force while
retaining a non-zero surface pressure distribution, correctly distinguishing a balanced
projectile from an untouched one.

**One-way influence.** A projectile placed ahead of its neighbour returns identically
zero load, and the transition as it is moved forward through the neighbour's Mach cone is
abrupt, as expected.

**Independent integrators.** The free-flight divergence has been computed both by the
direct transverse integration of Section 5.8 and by the superseded self-similar scalar
reduction of assumption A12. For the 7.62 mm pair these agree to 0.87 against 0.90 mrad,
a difference attributable to step size and table resolution.

**Exactness of the pairwise decomposition.** For the seven-body cluster the row sums of
the force matrix reproduce the independently computed net forces to zero residual in
double precision, confirming that the linearity argument of Section 5.9 is respected by
the implementation and not merely by the algebra.

**Analytic symmetry checks.** The seven-body cluster admits three results that can be
derived in closed form and were used as tests rather than as findings. The centre
projectile returns exactly zero net force and zero yawing moment. A ring projectile
returns exactly twice the isolated-pair force. Removing one ring projectile from contact
leaves the centre with exactly the isolated-pair force, directed toward the gap. All three
are reproduced to the precision of the surface quadrature. Section 9 gives the
derivations.

**Conical shock angles.** For M = 2.5 and a 22.6° cone half-angle the solver returns a
shock angle of 35.0°, consistent with published conical-flow tables, which give
approximately 33° at 20° and 37.5° at 25° for the same Mach number.

**Physical trend checks.** The coupling weakens and eventually disappears as Mach number
rises, which is correct: a higher Mach number sweeps the wave system further aft, so it
passes behind the neighbour's base. The coupling also disappears beyond a critical
spacing, for the same geometric reason.

# Reference results

Both cases below are a synchronised pair with axes two calibres apart at sea-level
standard conditions. Forces are per projectile, positive outward.

| Quantity | .22 LR high velocity | 7.62 × 51 M80 |
|:--|--:|--:|
| Calibre (mm) | 5.70 | 7.82 |
| Mass (g) | 2.59 | 9.53 |
| Speed (m s^−1^) | 384 | 851 |
| Mach number | 1.13 | 2.50 |
| Dynamic pressure (kPa) | 90 | 443 |
| Nose wave angle (deg) | 74.0 (detached) | 35.0 |
| Transverse force (N) | +0.21 | +3.62 |
| Transverse acceleration (g) | 8 | 39 |
| Yawing moment (mN m) | +3.9 | −34.5 |
| Precession rate (rad s^−1^) | 39.3 | −14.1 |
| Induced yaw (deg) | off scale | 2.7 |
| Coupling ends at (m) | 5.5 | 2.9 |
| Divergence (mrad) | 4.5 | 0.90 |
| Additional spread at 100 m (cm) | 45 | 9 |

The comparison is instructive. The rimfire experiences a force an order of magnitude
smaller, yet diverges five times as far, because it is light, slow, and remains coupled
over a longer distance. Its yaw response is off the scale of the linear estimate
altogether.

For the 7.62 mm case the sign reverses with stagger: a trailing projectile lagging by
approximately four calibres is drawn toward its neighbour with about 8 N rather than
pushed away. This is the expansion-field mechanism of Section 3 and it is corroborated
qualitatively by the classical result of Friedman and Cohen, who found for pairs of
minimum-drag bodies that interference is favourable when the auxiliary body's maximum
cross-section lies slightly forward of the Mach cone from the tail of the main body, and
unfavourable in the region between the nose Mach cone and the tail forecone.

# The subsonic case

Subsonic loadings are common — heavy, slow bullets intended for suppressed use, and
rimfire standard-velocity ammunition — and they behave in the opposite sense to everything
above. This section reports the subsonic branch of the model described in Section 5.10.
All results are for a two-calibre spacing, synchronised, at sea-level standard conditions.

| Quantity | .45 ACP 230 gr | .300 BLK subsonic 220 gr | .22 LR standard velocity |
|:--|--:|--:|--:|
| Calibre (mm) | 11.48 | 7.82 | 5.70 |
| Mass (g) | 14.90 | 14.26 | 2.59 |
| Speed (m s^−1^) | 250 | 305 | 330 |
| Mach number | 0.735 | 0.897 | 0.970 |
| Dynamic pressure (kPa) | 38 | 57 | 67 |
| Prandtl–Glauert β~s~ | 0.678 | 0.442 | 0.243 |
| Transverse force (N) | −0.502 | −0.410 | −0.519 |
| Transverse acceleration (g) | −3 | −3 | −20 |
| Drag increment ΔC~D~ | −0.030 | +0.000 | +0.005 |
| Outcome | contact | contact | contact |

The negative sign denotes attraction. Three features distinguish this from the supersonic
results, and all three follow from the change of equation type rather than from the
numbers.

**The bullets are drawn together, not driven apart.** Level with one another, each sits in
the accelerated flow through the gap and is sucked toward its neighbour. The forces are
small — half a newton, a few g on a heavy pistol bullet — but they act in the wrong
direction for a formation that is meant to stay open.

**The interaction never switches off.** Supersonically the coupling is self-terminating:
the projectiles separate, the neighbour's wave sweeps behind the base, and the load
vanishes at a definite distance. Subsonically the force is attractive, so the gap closes
rather than opens, and the force grows as it closes. The separations below, for the
.45 ACP pair, show a field that weakens smoothly with distance but is never cut off.

| Spacing (cal) | 1.5 | 2 | 3 | 4 | 6 | 8 |
|:--|--:|--:|--:|--:|--:|--:|
| Transverse force (N) | −0.978 | −0.502 | −0.171 | −0.071 | −0.018 | −0.006 |

Every one of these is convergent. The model duly runs each case to contact, and every
subsonic pair examined here closes within the modelled flight. That result should be read
carefully: long before contact the linearisation has failed, the reported force diverges as
the gap shuts, and there is no mechanism in the model for bodies at touching distance. What
it establishes is the sign, and the absence of any restoring mechanism — not a collision
prediction.

**Influence is no longer one-way.** The most useful diagnostic of the change of regime is
to place a projectile *ahead* of its neighbour, which supersonically guarantees it feels
nothing at all. Subsonically it does feel something.

| Lead of bullet B (cal) | −3 | −1 | 0 | +1 | +3 |
|:--|--:|--:|--:|--:|--:|
| Force on B (N) | +0.149 | −0.338 | −0.502 | +0.106 | +0.082 |

A projectile three calibres in front of its neighbour still carries a measurable load,
which cannot happen above Mach 1. The sign structure is also informative: attraction when
the two are roughly level, where each lies in the other's suction field, and mild repulsion
when staggered, where a nose sits in the stagnation overpressure ahead of or behind its
neighbour. The transition passes through zero at rather less than one calibre of stagger.

## The subsonic hexagonal cluster

The seven-body cluster of Section 10 behaves consistently. Symmetry still fixes the centre
projectile's net force at exactly zero, that argument depending only on the six-fold
arrangement and not on the flow model. The six ring projectiles are each drawn inward with
1.27 N, roughly two and a half times the pair value, and the cluster collapses toward its
centre rather than expanding away from it. Drag increments again add with the number of
neighbours, giving ΔC~D~ = −0.126 on a ring projectile and −0.179 on the centre.

No impact pattern is quoted, because there is none to quote: a convergent formation cannot
be projected forward to a report range, and the model reports contact instead.

## Where this leaves the transonic band

Neither formulation applies between roughly Mach 0.8 and 1.2. The subsonic branch is
Prandtl–Glauert corrected and its amplitudes grow without bound as Mach 1 is approached;
β~s~ has already fallen to 0.24 for the .22 LR standard-velocity case in the table above,
which is why that column should be treated as indicative of sign only. The supersonic
branch, approached from the other side, has wave angles lying almost across the flow and is
equally strained. The real difficulty is not the algebra but the physics: a transonic
projectile carries embedded supersonic pockets terminated by shocks, and neither
formulation contains anything of the kind.

This is an awkward result rather than an academic one, because a good deal of practical
ammunition lives in exactly this band. A .22 LR at standard velocity spends its entire
flight there. A high-velocity rimfire starts just above it and drops into it within a few
tens of metres. Any programme concerned with these loadings should treat the present model
as establishing the sign and the mechanism, and should plan on transonic CFD or direct
measurement for magnitudes.

# The seven-bullet hexagonal cluster

A natural extension of the pair is a close-packed cluster: one projectile on the axis and
six around it. This section treats that case specifically. Everything in Sections 4 and 5
applies unchanged; the subsonic counterpart is in Section 9.2.

## Geometry

The six outer projectiles are placed on a circle of radius equal to the nominal spacing
$s$, at sixty-degree intervals. Because a regular hexagon has its circumradius equal to
its side, this single parameter fixes every spacing in the cluster, and the arrangement is
uniformly packed: centre-to-ring and ring-to-adjacent-ring distances are both $s$. The
twenty-one distinct pairs fall into three classes.

| Pair class | Separation | Number of pairs |
|:--|--:|--:|
| Centre to ring, and ring to adjacent ring | s | 12 |
| Ring to next-but-one ring | s√3 | 6 |
| Ring to diametrically opposite ring | 2s | 3 |

At the two-calibre spacing of interest, and for a 7.62 mm projectile at Mach 2.5, only the
twelve nearest pairs are in contact: the remaining nine are separated by 3.46 and 4.00
calibres, beyond the cut-off at which the wave system sweeps past the base. Every
projectile therefore has either six neighbours in contact, if it is the centre, or three,
if it is on the ring. For the rimfire case the cut-off lies further out and the longer
pairs do contribute, which Section 10.5 addresses.

## What symmetry fixes exactly

Three results follow from the six-fold symmetry alone, independently of the aerodynamic
model, and are used in Section 7 as tests.

**The centre is unloaded.** Let $\mathbf{F}_1$ denote the force one projectile exerts on
another at spacing $s$, and $\hat{\mathbf{u}}_k$ the six unit vectors from the centre
toward each ring position. By the pairwise decomposition of Section 5.9 the net force on
the centre is

$$\mathbf{F}_C = -F_1 \sum_{k=1}^{6} \hat{\mathbf{u}}_k = \mathbf{0} ,$$

because six unit vectors at sixty-degree intervals sum to zero. The yawing moment vanishes
for the same reason. This holds for any axial stagger of the centre itself, since moving
it fore or aft preserves the symmetry.

**A ring projectile carries twice the pair load.** A ring projectile has three neighbours
in contact: the centre, directly inboard, and its two adjacent ring companions, each at
sixty degrees to the radial direction. Resolving radially,

$$F_R = F_1\left(1 + 2\cos 60^{\circ}\right) = 2F_1 ,$$

and the tangential components cancel, so the load on a ring projectile is purely radial
and exactly double that in an isolated pair. The computed values, 7.249 N against
3.624 N, reproduce this to four figures.

**Drag increments simply add.** The axial load is a scalar and admits no cancellation, so
the drag increment scales with the number of neighbours in contact,

$$\Delta C_{D} = n_c \,\Delta C_{D,\mathrm{pair}} .$$

With $\Delta C_{D,\mathrm{pair}} = -0.0216$ for the reference case, the ring value is
$3 \times (-0.0216) = -0.0648$ and the centre value $6 \times (-0.0216) = -0.1295$, both
reproduced exactly. The sign is worth noting: at this spacing the interference is
*favourable*, and the centre projectile enjoys twice the drag reduction of a ring
projectile. This is the same class of favourable interference that Friedman and Cohen
identified for pairs and triples of minimum-drag bodies.

## Forces and trajectories

All values below are for a two-calibre spacing, synchronised, at sea-level standard
conditions, with the impact pattern evaluated at 25 m.

| Quantity | M80 pair | M80 hex, centre | M80 hex, ring | .22 LR HV hex, ring |
|:--|--:|--:|--:|--:|
| Transverse force (N) | 3.624 | 0.000 | 7.249 | 3.646 |
| Transverse acceleration (g) | 39 | 0 | 78 | 143 |
| Yawing moment (mN m) | −34.5 | 0.0 | −69.0 | −4.3 |
| Drag increment ΔC~D~ | −0.0216 | −0.1295 | −0.0647 | −0.2502 |
| Coupling ends at (m) | 2.72 | 2.89 | 2.89 | 2.27 |
| Divergence (mrad) | 0.87 | 0 | 1.74 | 10.51 |
| Pattern at muzzle (cm) | 1.6 | 3.1 | 3.1 | 2.3 |
| Pattern at 25 m (cm) | 5.8 | 11.5 | 11.5 | 52.8 |
| Pattern growth | 3.7× | 3.7× | 3.7× | 23× |

The cluster doubles the divergence of a pair, exactly as the doubling of the force
requires, since the coupling duration is essentially unchanged. The centre projectile
holds its line while the ring expands around it, so the pattern grows as a hexagon of
increasing radius with an unmoved centre.

For the 7.62 mm cluster the pattern widens from 31 mm at the muzzle to 115 mm at 25 m,
and continues at 6.3 cm at 10 m, 20.2 cm at 50 m and 37.6 cm at 100 m. Growth is
essentially linear beyond about three metres, because the coupling has ended by then and
each projectile is coasting on the transverse velocity it acquired.

## The balance at the centre is a knife edge

The centre's exemption is a consequence of exact symmetry, and nothing restores it once
broken. Because the projectile sits in the strongest part of the combined wave field, the
loads that cancel are individually large, and the cancellation is correspondingly
delicate. Staggering a single ring projectile by a fraction of a calibre gives:

| Stagger of one ring projectile (cal) | Force on the centre (N) | As a fraction of the ring load |
|--:|--:|--:|
| 0 | 0.000 | 0 % |
| 0.10 | 0.417 | 6 % |
| 0.25 | 1.093 | 15 % |
| 0.50 | 2.327 | 32 % |
| ≥ 1.0 | 3.624 | 50 % |

The saturation is exact and follows from the one-way influence property: once a ring
projectile trails the centre by more than about a calibre, the centre lies outside its
Mach cone and stops feeling it altogether. The centre is then loaded by five neighbours
rather than six, and since the six sum to zero, the residual is

$$\left|\sum_{k \ne 1} \hat{\mathbf{u}}_k\right| = \left|-\hat{\mathbf{u}}_1\right| = 1 ,$$

so the net force is exactly $F_1$, the isolated-pair value, directed toward the gap.

The practical consequence is a tolerance requirement. Half a calibre of axial stagger is
3.9 mm for a 7.62 mm projectile, which at 851 m/s corresponds to a difference in firing
time of 4.6 µs; one calibre is 9.2 µs. Simultaneity to within a few microseconds is
therefore what separates an unloaded centre projectile from one carrying half the load of
its neighbours. For the rimfire cluster the same fractions correspond to 7.4 and 14.8 µs,
the tolerance being looser only because the projectile is slower.

Two further points follow. Staggering the centre does not load it, but it does change its
drag sharply: the increment moves from −0.13 when synchronised to +0.43 when trailing by
three calibres, so a centre projectile that falls behind is decelerated further and falls
behind faster still. Under assumption A13 this feedback is reported but not integrated,
and it is the most likely mechanism by which a real cluster would depart from these
predictions. Second, the centre's zero net force does not mean zero disturbance: it is
immersed in the strongest field of any projectile in the cluster, and any departure from
symmetry, whether in timing, in muzzle position or in projectile mass, converts directly
into transverse load.

## The rimfire cluster

The .22 LR cluster behaves differently in kind, not merely in degree. Because the wave
angle at Mach 1.13 is steep, the cut-off spacing is much larger, and the six next-but-one
and three diametrically opposite pairs are all in contact. The force matrix shows the
longer pairs contributing more than the nearest ones — 1.28 N at 3.46 calibres and 1.01 N
at 4.00 calibres against 0.21 N at 2 calibres — because the rimfire force-versus-spacing
curve is not monotonic. That non-monotonicity is real within the model but sits squarely
in the region governed by assumption A9, where the tail recompression is produced by a
smooth closing body rather than a wake. These numbers should be read as indicating that
the whole cluster is coupled, not as a quantitative ranking of its pairs.

The resulting divergence, 10.5 mrad, widens a 23 mm muzzle pattern to some 53 cm at 25 m.
The transverse acceleration reaches 143 g on a ring projectile despite a force of only
3.6 N, because the projectile is light. The induced yaw is off the scale of the linear
estimate. Little confidence should be placed in the magnitude; the qualitative statement
that a close-packed rimfire cluster disperses severely and at short range is robust.

# Validity envelope and limitations

**Amplitude accuracy.** At spacings of one to three calibres the field point is only two
to six body radii from the source axis, which is the near field. Linearised amplitudes
there should be regarded as optimistic, plausibly by twenty to forty per cent. Trends and
signs are considerably more trustworthy than magnitudes.

**The transonic band is uncovered.** Between roughly Mach 0.8 and 1.2 neither branch of
the model applies, for the reasons set out in Section 9.3. Approaching Mach 1 from below,
the Prandtl–Glauert amplitudes diverge; from above, the wave angles lie almost across the
flow, and in both cases the real flow contains embedded supersonic pockets and shocks that
neither formulation represents. A good deal of practical ammunition sits in this band, .22
LR at standard velocity for its whole flight.

**Blunt noses.** Where the nose shock detaches, the substitute wave-front angle
understates both the strength and the forward position of the true bow shock.

**Wake region.** Any configuration in which a projectile trails by more than roughly four
calibres places it in the region governed by assumption A9, and results there should be
treated as qualitative only. For short, flat-based projectiles a large fraction of the
total signature strength resides in the tail feature, so this limitation bites harder than
it does for long boat-tailed bullets.

**Shock-on-shock.** Assumptions A6 and A7 together mean that regions where two bow shocks
intersect — which is exactly what happens on the symmetry plane of a closely spaced
synchronised pair — are represented by superposition and a reflection factor rather than
resolved. Mach reflection, which is the likely regime at close spacing, is not captured.

**Yaw feedback.** The most significant physical omission. The induced yaw generates an
angle of attack, which alters both the projectile's own signature and its response to the
incident field, and which for a marginally stable projectile may not be a small
perturbation at all.

**No unsteady effects.** Assumption A1 excludes precisely the part of the flight where the
projectiles are closest together and the flow is least steady.

**Impact patterns exclude jump.** The patterns of Section 10 follow from the direct
transverse force alone. The aerodynamic jump arising from induced yaw, which Section 5.7
shows to be of comparable magnitude and which acts out of the plane of the applied moment,
is reported but not added to them. Predicted pattern widths should therefore be treated as
a lower bound.

**Symmetric cases are the fragile ones.** Where a result depends on cancellation rather
than on smallness, as the centre projectile's zero load does, the model's error does not
cancel with it. The tolerance figures in Section 10.4 are more trustworthy as orders of
magnitude than the zero they are measured against.

# Recommended next steps

1. **Euler CFD verification** at two or three representative points: a synchronised pair
   at two calibres, a pair staggered to the attractive condition, and a case near the
   spacing at which coupling ceases. Inviscid Euler is sufficient to test assumptions A5
   to A8, which are the dominant uncertainties, without incurring the cost of resolving
   the wake.

2. **Six-degree-of-freedom coupling.** Replace the diagnostic of Section 5.7 with an
   epicyclic yaw model driven by the computed moment history, so that induced yaw and the
   resulting aerodynamic jump are integrated rather than estimated. This is the single
   change most likely to alter the predicted dispersion.

3. **Wake treatment.** Substitute a base-pressure correlation and an empirical wake
   closure for the smoothstep of Section 5.2, which would make staggered configurations
   quantitatively usable.

4. **Transonic coverage.** The band between Mach 0.8 and 1.2 is represented by neither
   branch of the model, and a substantial part of the ammunition of interest sits in it.
   Closing that gap needs a transonic small-disturbance or full-potential treatment at
   minimum, and realistically Euler CFD.

5. **Timing tolerance.** Section 10.4 turns the centre projectile's balance into a
   requirement for simultaneity of a few microseconds. Whether that is achievable, and what
   the actual round-to-round scatter of a multi-barrel arrangement is, is a question for the
   firing mechanism rather than the aerodynamics, and it should be measured before the
   symmetric predictions are relied upon.

6. **Experimental correlation.** Two barrels, a known spacing, and a spark-shadowgraph or
   high-speed schlieren station a few metres from the muzzle would test the wave geometry
   directly, which is the model's most confident prediction. Paired-target dispersion
   measurement at 100 m would test the integrated result. A .22 WMR is a useful compromise
   for such a test: it retains the convenience of rimfire while sitting at M ≈ 1.7,
   with an attached nose shock, inside the regime the model can represent.

# References

Anderson, J. D. (2003). *Modern Compressible Flow: With Historical Perspective*, 3rd ed.
McGraw-Hill. — Oblique and conical shock relations; Taylor–Maccoll solution procedure.

Ashley, H. and Landahl, M. (1965). *Aerodynamics of Wings and Bodies*. Addison-Wesley. —
Linearised supersonic slender-body theory and the equivalent-area representation.

Friedman, M. D. and Cohen, D. (1954). *Arrangement of Fusiform Bodies to Reduce the Wave
Drag at Supersonic Speeds*. NACA Technical Note 3345. — Two- and three-body arrangements
of bodies of revolution; establishes that interference may be favourable or unfavourable
depending on relative axial position, and identifies the Mach-cone geometry that
determines which.

Liepmann, H. W. and Roshko, A. (1957). *Elements of Gasdynamics*. Wiley. — Oblique shock
theory, Prandtl–Meyer expansion, weak-wave reflection.

McCoy, R. L. (1999). *Modern Exterior Ballistics: The Launch and Flight Dynamics of
Symmetric Projectiles*. Schiffer. — Gyroscopic stability, aerodynamic jump, normal-force
coefficients and inertial properties of small-arms projectiles.

Murphy, C. H. (1963). *Free Flight Motion of Symmetric Missiles*. Ballistic Research
Laboratories Report No. 1216, Aberdeen Proving Ground. — Epicyclic yaw theory underlying
the precession estimate of Section 5.7.

Schmidt, E. M. and Shear, D. D. (1978). Aerodynamic interference during sabot discard.
*Journal of Spacecraft and Rockets*, **15**(3), 162–167. — Directly analogous problem of
multiple bodies flying in close proximity at supersonic speed; reports that the impulse
delivered by aerodynamic interaction during discard is comparable in magnitude to the
transverse impulse imparted in-bore, which supports the present finding that a small force
acting briefly can dominate dispersion.

Taylor, G. I. and Maccoll, J. W. (1933). The air pressure on a cone moving at high speeds.
*Proceedings of the Royal Society A*, **139**, 278–311. — Original conical-flow solution.

Ward, G. N. (1955). *Linearized Theory of Steady High-Speed Flow*. Cambridge University
Press. — Source-distribution formulation for slender bodies of revolution.

Whitham, G. B. (1952). The flow pattern of a supersonic projectile. *Communications on
Pure and Applied Mathematics*, **5**(3), 301–348. — The F-function and its application to
the far field of a projectile; the basis of Section 5.3.

Whitham, G. B. (1974). *Linear and Nonlinear Waves*. Wiley. — Nonlinear propagation,
signature ageing and shock fitting; the corrections omitted under assumption A5.

# Appendix A — Default parameters

| Parameter | .22 LR HV | 7.62 M80 | Notes |
|:--|--:|--:|:--|
| Calibre d (mm) | 5.70 | 7.82 | |
| Overall length L (cal) | 1.78 | 3.90 | |
| Ogive length L~n~ (cal) | 0.63 | 2.50 | Round nose vs. secant-equivalent spitzer |
| Boat-tail length L~bt~ (cal) | 0.25 | 0.60 | Rimfire value represents the heel |
| Boat-tail angle φ (deg) | 15 | 9 | |
| Mass m (g) | 2.59 | 9.53 | 40 gr, 147 gr |
| Centre of gravity x~cg~ (cal) | 0.85 | 2.20 | Aft of tip |
| Twist n~t~ (in/turn) | 16 | 10 | |
| Muzzle speed V (m s^−1^) | 384 | 851 | |
| Wake closure L~w~ (cal) | 1.5 | 1.5 | Assumption A9 |
| Relaxation exponent k | 0.6 | 0.6 | Assumption A8 |

Subsonic loads used in Section 9:

| Parameter | .45 ACP 230 gr | .300 BLK subsonic 220 gr |
|:--|--:|--:|
| Calibre d (mm) | 11.48 | 7.82 |
| Overall length L (cal) | 1.46 | 4.03 |
| Ogive length L~n~ (cal) | 0.35 | 2.70 |
| Boat-tail length L~bt~ (cal) | 0.00 | 0.45 |
| Boat-tail angle φ (deg) | 0 | 7 |
| Mass m (g) | 14.90 | 14.26 |
| Centre of gravity x~cg~ (cal) | 0.72 | 2.30 |
| Twist n~t~ (in/turn) | 16 | 8 |
| Muzzle speed V (m s^−1^) | 250 | 305 |

Atmosphere is taken as ρ~∞~ = 1.225 kg m^−3^ and T~∞~ = 288 K unless otherwise stated.

# Appendix B — Algorithm summary

1. Build $r(x)$ from the ogive, cylinder and boat-tail parameters; append the wake closure.
2. Form $S(x)$, differentiate twice, smooth once.
3. Tabulate $F(\tau)$ by analytic panel integration.
4. Solve Taylor–Maccoll for $\theta_c$; if detached, take the maximum-deflection angle.
5. Tabulate $\beta_\mathrm{eff}(\varrho)$.
6. For each ordered pair, integrate the surface load on one projectile due to the other
   alone, giving the force matrix $\mathbf{F}_{ij}$; sum each row for the net force.
7. Resolve outward from the formation centroid to obtain $F_\mathrm{lat}$ and
   $M_\mathrm{lat}$; derive $\Omega_p$, $\alpha_\mathrm{ind}$ and $F_\mathrm{jump}$.
8. Integrate the transverse equations of motion for all projectiles simultaneously,
   recomputing the loads each step, until every induced load is zero; record $x_c$ and
   each $\mathbf{v}_{\perp,i}$.
9. Coast to the report range and form the impact pattern and its width $D(X)$.

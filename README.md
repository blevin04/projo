# Stress and strain rosette analyser

A web app for EMT 5203. It analyses a 2D stress state and reduces rectangular and delta strain rosettes.

Run it by opening `index.html`. Test the maths with `node test.js`. `mechanics.js` holds the equations and `app.js` handles inputs and drawing.

## Sign conventions and assumptions

Tension is positive. Angles are in degrees, anticlockwise from +x. θ locates the outward normal n of the selected plane. τxy is positive towards +y on the +x face, and τnt is positive 90° anticlockwise from n. On Mohr’s circle +τ points down, so a plane rotation θ appears as 2θ in the same sense.

Stresses are in MPa, E in GPa and strains in microstrain (engineering shear in microradians). The material is isotropic and linear elastic, strains are small, and the surface is in plane stress (σ3 = 0). No correction is made for gauge transverse sensitivity or temperature.

## Equations

Stress on a plane:

    σn  = (σx+σy)/2 + (σx−σy)/2 cos2θ + τxy sin2θ
    τnt = −(σx−σy)/2 sin2θ + τxy cos2θ

Principal values:

    R = √[((σx−σy)/2)² + τxy²]
    σ1,2 = (σx+σy)/2 ± R
    θp1 = ½ atan2(2τxy, σx−σy)
    maximum in-plane shear = R, on the plane θp1 − 45°

Each rosette gauge reads ε(θ) = εx cos²θ + εy sin²θ + γxy sinθ cosθ. Solving the three equations gives:

    Rectangular: εx = εa, εy = εc, γxy = 2εb − εa − εc
    Delta:       εx = εa, εy = (2εb + 2εc − εa)/3, γxy = 2(εb − εc)/√3

Principal strains use the circle equations with γxy/2 in place of τxy. Hooke’s law for plane stress then gives:

    σ1 = E/(1−ν²) (ε1 + νε2),  σ2 = E/(1−ν²) (ε2 + νε1)
    τxy = E γxy / [2(1+ν)],     ε3 = −ν(εx+εy)/(1−ν)

## Validation

Rosette cases use E = 200 GPa and ν = 0.3.

| Case | Inputs | Expected (hand) | Computed |
|---|---|---|---|
| Stress 1 | 80, 20, 40; θ=30° | σ1=100, σ2=0, θp=26.565°, τmax=50, σn=99.641, τnt=−5.981 | matches |
| Stress 2 | −40, 60, −30; θ=45° | σ1=68.310, σ2=−48.310, θp=−74.518°, τmax=58.310, σn=−20, τnt=50 | matches |
| Rectangular | 600, 500, −200 | γ=600, ε1=700, ε2=−300, θp=18.435°, σ1=134.066, σ2=−19.780 | matches |
| Delta | 500, 400, −300 | εy=−100, γ=808.290, ε1=703.322, ε2=−303.322, θp=26.707°, σ1=134.577, σ2=−20.291 | matches |

Agreement is within 0.002 in the units shown.

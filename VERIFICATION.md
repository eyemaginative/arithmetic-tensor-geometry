# ATG v0.9.0 — release verification

- Parent archive SHA-256: `9803610fbe5ec09429bd9c2aa127cd94f992c0a776857be93fbb18d2109fbd36`; manifest SHA-256: `27dec637641552c49ef8945a3e7ed4645ad49421a6716cc140675a08d9bdd270`. All 81 parent manifest entries verified. Parent 82-file Git tree `ae0f24e147814dc25410484baec797d4bfb3788c` and published manifest Git blob `60bbd12eb3ca7ba4d6863e06241cdbfcedfc3989` match public commit `f14ca0925a29b2ce58fe5259ed94e4a96d2f7314`. Owner publication transcript COMPLETE PASS; Pages run 51873136028 successful and live v0.8.0 homepage and ATG-08 retrieved. Facebook preview remains unconfirmed.
- Python unittest discovery: 107/107 PASS (97 previous, 10 new). All 15 JavaScript test scripts PASS (13 previous, 2 new). New independent numerical cases: 1,860 nearest congruence cases (brute force); 4,860 determinant perturbations; 1,936 inverse sensitivity cases; 2,268 recurrence rows from 252 trajectories (closed-form sums). Python uses Fraction; JavaScript uses BigInt exact rational arithmetic. Tests cover strict sufficient conditions, equality/ties, negative and zero inputs, singular matrices, undefined inverses, cancellation and invalid inputs.
- Simulated UI: all four resets and defaults, singular determinant, stable valuation without guarantee, undefined inverse, cancellation, 32 prime/precision combinations and 21 recurrence step choices PASS. Simulated DOM is not actual browser rendering.
- Internal local links, assets and anchors: 156/156 across 11 HTML pages, unique element IDs; all JavaScript syntax checks pass. Original 1200 × 630 social preview visually inspected.
- 74 previous files byte-identical, eight documentation/homepage/manifest files modified, nine new files, 91 total. All previous eight lesson pages, mathematical cores, tests, media and licenses remain unchanged.
- Scope: nearest integer in one prime-power residue class; sufficient determinant valuation stability for 2×2 integer perturbations; scalar inverse differences and local magnitude preservation; finite affine integer recurrence with ordinary and ultrametric bounds. Not a general tensor perturbation theorem, asymptotic wire bound or complexity classification.
- Owner browser acceptance: 10/10 PASS on December 28, 2026; owner supplied screenshots of the nearest-congruence precision and tie cases, determinant guarantee and nonguarantee cases (including zero determinant and same valuation without guarantee), inverse sensitivity and undefined inverse cases, and repeated error, cancellation and zero-step cases. The owner also reported passing homepage, reset controls and regression. Actual browser rendering was tested by the owner; the local Chromium executable remains unavailable to the assistant. A cosmetic observation: long metric labels/values may wrap midword at some viewport widths (e.g., Guaranteed or Not applicable); no mathematical or functional failure was reported. The accepted HTML and UI scripts are preserved without layout changes.
- Accepted candidate archive SHA-256: `78a0c5dfd9878d1362ba5ff7c006081708238d6f11349c47afb297e0df26923f`. Release preparation changes only publication labels, documentation (including the proposed documentary in the roadmap), social draft heading and the integrity manifest. All accepted mathematical implementations, lesson pages, tests and media remain byte-identical. No remote writes, commits, pushes or user development-directory modifications.

## Owner browser acceptance

The owner completed the following checks on the isolated candidate. Final homepage label is v0.9.0 without the candidate suffix. All four laboratory resets are independent.

1. Homepage: v0.9.0 candidate; open ATG-09.
2. A: Reset nearest integer. Modulus 8, nearest 41, real error 3. Set precision k=4: nearest 33, error 5.
3. A: reset, set target t=37. Tie Yes, nearest 33, error 4. Reset.
4. B: Reset determinant. Original determinant 4, perturbed determinant 12; valuations 2 and 2; sufficient guarantee Guaranteed.
5. B: set precision k=2. Perturbed determinant 8, valuation 3, Not guaranteed. Set E11=−1: perturbed determinant 0, valuation ∞. Set E11=2: valuation 2, same valuation Yes, still Not guaranteed. Reset.
6. C: Reset inversion. x=1/8, y=3/8, real input error 1/4, relative local input error 1/2, real inverse error 16/3, local inverse error 1/16, Guaranteed.
7. C: set perturbation h=−4: y=0; inverse differences Not applicable. Reset.
8. D: Reset recurrence. After 5 steps, final error 124, real bound 124, local norm and bound 1/4.
9. D: set c=−1: error 4, real bound 20. Set n=0: error 0, both bounds 0. Reset.
10. Verify all four resets, narrow-window usability (recurrence table may scroll horizontally) and previous eight lesson pages.

All ten checks passed as reported by the owner. Separate manual commit and push authorization remain required.

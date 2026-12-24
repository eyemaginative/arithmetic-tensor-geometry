# ATG v0.6.0 — release verification

- Parent release archive SHA-256: `4486b62033e4ffdfcc81dd84bf9ae3a65929dae75448d03379001cb6ea9be936`; manifest SHA-256 `beb516bdb6ec8375ce738c31a9d8ebe8284bca9c7cedd32c2946170833a05ca9`. All 54 parent manifest entries verified; reconstructed 55-file Git tree matches `2d7cad0898cf21f6135510cdd319e2cb7cf0b1cc` at published commit `c6a8a60931a0a48103542d131f204edb176eb43b`.
- GitHub Pages deployment 51613883993 successful; live ATG-05 retrieval verified. Owner reported ten ATG-05 browser checks passed; ATG-05 Facebook preview refresh not yet reported.
- Python unittest: 71/71 PASS (58 prior, 13 new). JavaScript ATG-06: 1,764 multiplicative norm cases, 2,916 ultrametric triples, 756 rational digit cases, 120 root-lifting levels compared with 790,020 independently enumerated residues. Examples, zero, negative valuation, invalid inputs and residue group compatibility pass.
- Earlier Node regression: ATG-02 216 local map combinations and 11 shears; ATG-03 864 transformation cases and simulated UI; ATG-04 81 row-support cut profiles, 2,025 exact power comparisons and simulated UI; ATG-05 2,500 exact field pairs, 544 rational conic points, 32 residue cases and simulated UI; all PASS.
- ATG-06 simulated DOM event smoke test: examples, invalid input handling, zero and negative valuation, 24 digit choices, 24 tree choices, 120 lift choices, independent resets and finite SVG attributes PASS. This is not a browser renderer or layout test.
- Local links/anchors/assets: 102/102 PASS across eight pages; JavaScript syntax PASS. Original 1200 × 630 preview visually inspected. All prior lesson pages, code, media, tests and licenses unchanged.
- Scope: exact rational p-adic norm and distance for p=2,3,5,7; finite compatible residues at precision 1–6 for p-integral rationals; residue partitions of three integers; finite lifting of X²−D for D=1,2,3,5,7. Not an implementation of arbitrary infinite p-adic numbers or general Hensel theorem, and not a proof of advanced arithmetic tensor geometry.
- Owner reported 10/10 functional browser acceptance checks passed on December 24, 2026. Screenshots confirm default and zero distance, negative and rational digits, the nonintegral rational case, ultrametric geometry and all three root-lifting examples. The local Chromium wrapper was missing its executable during candidate development; browser rendering was not independently tested by the assistant. Final homepage label, live deployment and social preview remain pending. No remote writes, commits or pushes.
- Candidate archive SHA-256: `38438b1066a13d5ccb2e78b3e246514df98b32a968a26910058666a57e9cee66`. Finalization changes only release labels, documentation, social draft heading and manifest. Tested lesson pages, mathematics, tests and media remain byte-identical to the accepted candidate.

## Owner browser acceptance — simple functional checks

Each laboratory has its own prime selector; resets do not affect other laboratories. Enter the expected integers directly into the number fields. Compare the visible values, not independent mathematical proofs.

1. Homepage displays v0.6.0 and ATG-06 opens.
2. Laboratory A click **Reset distance**: ordinary distance 1000, valuation 3, p-adic distance 1/8.
3. A: set Distance prime p=3; distance 1. Set Integer y=1; both distances 0, valuation ∞. Click Reset distance.
4. B click **Reset digits**: rational −1, precision 5, final residue 31 and five 1 digits.
5. B set Numerator=1, Denominator=3: final residue 11. Set Denominator=2: valuation −1, norm 2, Not integral. Click Reset digits.
6. C click **Reset residue tree**: distances X,Y=1/8, X,Z=1/4, Y,Z=1/4; strong triangle inequality PASS. Mod 8: X and Y stay together, Z separates. Mod 16: all separate.
7. D click **Reset root lifting**: initial roots 3,4; final modulus 343; final roots 108,235. Table level 2 roots 10,39.
8. D set Lifting prime p=5 and Polynomial radicand D=5: initial root 0, final roots None, repeated-root status. Both inputs are in Laboratory D.
9. D set Lifting prime p=2 and Polynomial radicand D=1 (precision 3): final roots 1,3,5,7. Click Reset root lifting.
10. Verify all four named resets, narrow-window usability and that ATG-01 through ATG-05 still function.

All ten checks were reported PASS on the candidate. Local commit and public push require separate owner authorization.

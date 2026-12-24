# ATG v0.5.0 — release verification

- Parent release archive SHA-256: `c455b6e933e97c0dc20a457dc1a07e13347722163a1d28d75977b99da02fe6bd`; manifest SHA-256 `a7a4ead584860ffc79fe5410f12fd1e43055068fd77b3b297909c60fdc8d3aba`. All 45 parent manifest entries verified; reconstructed 46-file Git tree matches `079f1738411cdca676682e03ec8eaf19943d9ddd` at published commit `0f0fdb42a5faf0492eb31a4deef3947a77db269c`.
- GitHub Pages deployment 51609107694 successful; live ATG-04 retrieval verified. Owner reported all ten ATG-04 functional checks passed; ATG-04 Facebook refresh remains unreported.
- Python unittest: 58/58 PASS (46 prior, 12 new). ATG-05 JavaScript: 2,500 exact coefficient-pair cases, 544 rational-slope conic cases and 32 prime/radicand residue cases; explicit arithmetic, minimal polynomial, zero and invalid input checks pass.
- Earlier Node regression: ATG-02 216 local map combinations and 11 shears, ATG-03 864 transformation cases and simulated UI, ATG-04 81 row-support cut profiles, 2,025 exact power comparisons and simulated UI pass.
- ATG-05 simulated DOM event smoke test: initialization, field and embedding controls, rational and zero elements, all 32 residue choices, 416 slope choices, four resets, finite SVG attributes PASS. This is not browser rendering or layout testing.
- Local links/anchors/assets: 85/85 PASS across seven pages; JavaScript syntax PASS. 1200 × 630 original social preview inspected. Previous lesson pages, code, media, tests and licenses unchanged.
- Scope: four selected positive squarefree radicands, exact rational coefficients, two real embeddings, finite-slope rational parametrization of a norm-one conic, enumeration over eight prime fields. Approximate rendering/decimal embeddings are explicitly marked. Does not establish the advanced arithmetic tensor geometry research theorem.
- Owner reported 10/10 functional browser acceptance checks passed on December 24, 2026. Screenshots confirm field operations, division by zero, rational-point values, finite-field cases, and the repeated-root case D=5, p=5 with root 0 and ten norm-one points. The local Chromium wrapper was missing its executable during candidate development; browser rendering was not independently tested by the assistant. Final homepage label, live deployment and social preview remain pending. No remote modifications, no Git commits and no pushes.
- Candidate archive SHA-256: `f7330ce1828636545a384c78cabe8d662395d98dd33a7b81c5d5f988d2e858a5`. Finalization changes only labels, documentation, social draft heading and manifest. All lesson pages, mathematics, tests and media remain byte-identical to the accepted candidate.

## Owner browser acceptance — simple functional checks

These checks compare visible controls and values with expected results; they do not require independent mathematical proof.

1. Homepage v0.5.0, navigate to ATG-05.
2. Reset field: z=1+√2, w=1−√2, sum=2, product=−1.
3. Set C=0, E=0: division displays "Undefined (division by zero)"; reset.
4. Default embeddings: conjugate 1−√2, trace 2, norm −1, inverse −1+√2; polynomial X²−2X−1.
5. Set D=5, A=B=1, M=2: minimal polynomial X²−X−1; set B=0: X−1/2. Reset z and D.
6. Reset slope: x=3, y=2, norm=1. Set slope denominator to 3: x=11/7, y=6/7, norm stays 1.
7. Reset prime: D=2, p=7 roots 3 and 4; six norm-one points. Set p=3: no roots; four points.
8. In Laboratory A set Radicand D=5. Without resetting, scroll to Laboratory D and set Prime p=5. Root 0, ten norm-one points and repeated-root status. Then click Reset prime and D.
9. Move sliders and verify four reset controls.
10. Check narrow-window usability and that ATG-01 through ATG-04 still open and function.

All ten checks reported PASS on the candidate. Local commit and public push require separate owner authorization.

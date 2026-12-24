# ATG v0.2.0 — release verification

- Parent archive SHA-256: `7d3abb9727f92c3990d060c6a821651e5d1142f094e572d603a7bbbd7f57c97d`. Its manifest and all 20 listed file hashes were verified before development.
- Python unittest: 21/21 PASS (9 prior foundation cases plus 12 new network cases). Exact arithmetic over integers and fractions; tests include 125 local-map combinations and 27 invertible-map combinations.
- Node numerical checks: PASS for matrix product, determinant, flattenings, projection, zero, 11 shear cases, and all 216 combinations of the six preset local maps. The direct two-summand expression was checked against the general contraction for every map combination.
- JavaScript external and inline syntax: PASS. Internal links/anchors/local assets: 34/34 PASS.
- Protected files: 8/8 byte-identical to v0.1.0 (ATG-01 lesson, foundation module and tests, original animation and preview, MIT license, license policy and licensing page).
- Candidate browser acceptance: 11/11 PASS, reported by the project owner on December 24, 2026: homepage, contraction, determinant, gauge invariance, identity maps, projection, zero map, invertible maps, reset controls, responsive layout, and ATG-01 regression. The owner tested the candidate; independent Chromium execution previously failed because local navigation was blocked.
- Finalization changes only release labels and documentation (including the social draft header); ATG-01 and ATG-02 lesson HTML, all computational code, media, and tests remain byte-identical to the accepted candidate. Final homepage label spot-check, live deployment and actual Facebook preview remain pending.
- Scope: classical tensor algebra and rank inequalities. This is not a general tensor-rank solver or a proof of advanced ATG results. No remote modifications performed.

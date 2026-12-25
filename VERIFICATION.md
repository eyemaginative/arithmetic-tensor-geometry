# ATG v0.7.0 — release verification

- Parent release archive SHA-256: `73714c0a8c0305d4cd156f8543257f6fb9974f8696a4a94defbe921d09df9715`; manifest SHA-256: `1f01eb547fff7d42da54ad4fd41f92c8aff4372e3253c73e257fbf716c5cf858`. All 63 parent manifest entries verified. Parent 64-file Git tree reconstructed and matched `5ef522f0db3ca5479795b024ec8edea66cb01e1a` of public commit `78bbc0de9ba5adb69b9ef87739f8e1b62a4b4d98`.
- Published v0.6.0: owner reported 10/10 local browser checks and successful manual commit/push. GitHub Pages deployment 51639739000 succeeded; live ATG-06 retrieval verified. Social preview refresh not yet reported.
- Python unittest discovery: 85/85 PASS (71 prior, 14 new). ATG-07 exact JavaScript checks: 3,000 rational products, 349 coprime CRT cases with independent brute-force comparison, 1,575 local/real approximation cases with direct exact bound and residue checks, zero, invalid inputs and primes outside the selected UI list. Python separately tests the same number of rational, CRT and approximation inputs with Fraction arithmetic.
- All 12 existing and new Node test scripts PASS, including prior network, geometry, spectrum, quadratic field and p-adic numerical and simulated DOM tests.
- ATG-07 simulated UI: initial examples, all four independent resets, invalid and zero inputs, non-diagonal norm-one tuple, 192 distinct-prime/exponent CRT choices, all 101 approximation slider values PASS. Simulation is not actual browser rendering.
- Local links, anchors and assets: 119/119 PASS across nine HTML pages. Unique element IDs; JavaScript syntax PASS. Original 1200 × 630 PNG preview inspected visually.
- 56 previous files byte-identical, 8 documentation/homepage/manifest files modified, 9 new files; 73 total. All earlier lessons, numerical cores, tests, licenses and media remain unchanged.
- Scope: normalized rational product formula with every active prime; finite rational-coordinate adeles and ideles with constant 0/1 tail; exact CRT for distinct prime powers; one explicit weak approximation construction using residues mod 8 and 9. Not an implementation of arbitrary completions or infinite adelic tuples, not a general theorem proof for arithmetic tensor geometry, and not a claim of density in the entire adele ring.
- Owner browser acceptance: 10/10 PASS on December 25, 2026, including homepage, product formula, negative rational and zero, adele and idele, noninvertible adele, diagonal rational, Chinese remainder theorem, coprimality validation, weak approximation, resets and regression. Screenshots support the reported calculations and validation message. Actual browser rendering was tested by the owner; the local Chromium executable remains unavailable to the assistant.
- Accepted candidate archive SHA-256: `eb2e59ac174ce7aac7253e5e08edc4a8bf8f7be3d6a805252201a66303f42f37`. Only publication labels, documentation, social draft heading and integrity manifest change during finalization. All accepted lesson pages, mathematical sources, tests and media are preserved byte-for-byte. No remote writes, commits or pushes, nor changes to the owner's local development directory.

## Owner browser acceptance

The owner completed the following checks from an isolated candidate extraction. In the final release, the homepage label is v0.7.0 without the candidate suffix. Each laboratory has its own independent controls and reset; simply match the readouts.

1. Homepage: v0.7.0 candidate; ATG-07 opens.
2. Laboratory A: Reset product formula. Reduced rational 12, real norm 12, all prime norms product 1/12, total 1.
3. A: numerator -12, denominator 35. Prime norms at 2,3,5,7 = 1/4,1/3,5,7; total 1. Numerator 0: product formula not applicable. Reset.
4. B: Reset adele. Adele Yes, idele Yes, diagonal No, product 24; nonintegral places 2,3.
5. B: Every other prime = 0. Adele Yes, idele No, product Not an idele.
6. B: set all four controls to 1. Diagonal Yes and product 1. Optional: set first three to 12 with tail 1; product 1, diagonal No. Reset.
7. C: Reset remainders. Canonical solution 13, combined modulus 72, PASS.
8. C: change second prime to 2. Distinct-primes validation message (not a claim that all noncoprime systems are unsolvable). Reset.
9. D: Reset approximation. q=373/721, error=25/1442, bound=36/721, residues 5 and 4. Set k=100: q=3613/7201, error=25/14402; same residues and PASS. Reset.
10. Verify independent resets, narrow-window usability and previous six lessons.

All ten checks were reported PASS. Final release label check, separate manual commit and push, live deployment and social preview verification remain pending.

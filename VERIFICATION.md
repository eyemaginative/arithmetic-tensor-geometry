# ATG v0.8.0 — release verification

- Parent archive SHA-256 `148c860d7537022206d7bb26ee78e988ac01e1fb543f870d87b67c7b16e04ef1`; manifest SHA-256 `30c01f05130961c9a332c28be199b4b752fcc0485f320fe6a662435eb25c667e`. All 72 parent manifest entries verified; reconstructed 73-file Git tree `ea88a7bae18d0b528ec9192be6e225c8d5593b27` equals the tree pinned in the successful owner publication transcript. GitHub main independently verified at `5aec95b1f2fe7424a4d1dedd876359b2eac4657e`; published manifest Git blob `fa325cbb897490a0bcb65596acb3da8e54329b42` matches local bytes.
- Parent owner browser acceptance 10/10 PASS, manual publication successful, GitHub Actions Pages run 51866460932 completed successfully, live ATG-07 retrieval verified. Facebook preview refresh not yet reported.
- Python unittest discovery 97/97 PASS (85 prior, 12 new). JavaScript 13/13 actual test scripts PASS (11 prior, two new). Earlier v0.7.0 documentation mistakenly counted 12 Node scripts; all 11 prior scripts ran and passed, and all remain unchanged.
- New tests: 7,500 rational matrix/prime/denominator cases; 1,024 binary tensor/prime cut profiles; 400 projective height/scale cases; 1,296 dual real/modular error cases. Python verifies via Fraction arithmetic, row reduction and finite-field row-span enumeration. JavaScript independently checks proportional rows, finite-field row spans, residues and exact norm products and error inequalities. Additional weighted and zero tensors, nonintegral reductions, validation and reference examples pass.
- New simulated UI events: default values, invalid input, four resets, nonintegral reductions, preset switching, exact projective scaling, zero tensor, independent error tests and 32 prime/precision combinations PASS. Simulated DOM is not actual browser rendering.
- Local internal links and assets: 137/137 PASS across ten HTML pages; element IDs unique; external script syntax PASS. Original 1200 × 630 social preview visually inspected.
- 65 previous files byte-identical, eight documentation/homepage/manifest files modified, nine new files; 82 total. Prior seven lesson pages, mathematical sources, tests, licenses and media unchanged.
- Scope: rational 2×2 matrix rank, reduction of p-integral entries, integer 2×2×2 flattenings, classical coordinate projective height for rational scalar multiples of integer vectors, finite error comparison for a fixed weighted diagonal tensor pair. Field extension preserves matrix and cut ranks; reduction can lower them. Classical projective height is not a spectral or geometric functional in the research manuscripts. The reference 3-4-5 triangle shared binary-index price is separate from the finite error tests; no general optimization or asymptotic wire theorem is implemented or proved.
- Owner browser acceptance: 10/10 PASS on December 25, 2026, covering homepage, matrix reduction, nonintegral reduction, tensor cut ranks, product and zero tensors, projective height, zero projective height validation, simultaneous approximation, independent error requirements, reset controls and regression. Screenshots support the reported mathematical readouts. Actual browser rendering was tested by the owner; the local Chromium executable remains unavailable to the assistant.
- Accepted candidate archive SHA-256: `03ca0a3f8e173ae42f3c6c761806386686b9bfd1edafd6051ab5ceec0da269c7`. Finalization changes only publication labels, documentation, the social draft and integrity manifest. All accepted lesson pages, mathematical sources, tests and media are preserved byte-for-byte. No remote writes, commits, pushes or user development-directory modifications.

## Owner browser acceptance

The owner completed the following checks from an isolated candidate extraction. The final homepage label is v0.8.0 without the candidate suffix. All four laboratory resets are independent.

1. Homepage: v0.8.0 candidate; open ATG-08.
2. Laboratory A: Reset matrix, expect determinant 2, rank 2, local rank 1, determinant norm 1/2. Set p=3: reduced rank 2.
3. A: select p=2, denominator d=2: local rank Unavailable. Set a₀₀=2: local rank 2. Reset.
4. B: Reset tensor cuts. Expect rational (2,2,2), reduced (1,1,1) and PASS. Set p=3: both (2,2,2).
5. B: choose Product tensor: both (1,1,1); Zero tensor: both (0,0,0). Reset.
6. C: Reset height. Expect real maximum 6, finite product 1/2, projective height 3. Scalar numerator=3 and denominator=5: real 18/5, finite 5/6, same height 3.
7. C: scalar numerator 0: Not applicable. Reset.
8. D: Reset dual error: squared relative error 1/512, local norm 1/4, modulus 4, both PASS. k=3: modular FAIL; e=8: both PASS.
9. D: reset, set m=8: real FAIL, modular PASS. Set e=0: both PASS. Reset.
10. Verify four resets, narrow-window usability and all seven previous lessons.

All ten checks passed as reported by the owner. The final release still requires separate manual commit and push authorization.

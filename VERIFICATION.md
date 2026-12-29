# ATG v0.10.0 — release verification

- Parent archive SHA-256: `dd6f00a62da617a2c38894c2ab1903b1beb1f80c6e02b7e8eb98a4a79358a16a`; manifest SHA-256: `b78c30dbbf0ca9547ac2ca8da574096738eb9d892151093563e4ee56a3d65938`. All 90 parent manifest entries verified. Parent 91-file Git tree `7906815a5544f066fbf6f5cb4be7aa656dece391` and published manifest Git blob `82e63fdf2d23f902270a2315ba0de077ca8b4238` match public commit `4499aa8fbccbfd320c4fb62327f7f75a67177573`. Owner publication transcript COMPLETE PASS; Pages run 52439328156 successful and live v0.9.0 homepage and ATG-09 retrieved. Facebook preview remains unconfirmed.
- Python unittest discovery: 116/116 PASS (107 previous, nine new). All 17 JavaScript test scripts PASS (15 previous, two new). New exact checks in both languages: 64 loop-growth cases; 6,561 matrix products for all paired 2×2 matrices with entries in {-1,0,1}; 13 recursive depths; 1,875 bilinear evaluations and complete coefficient-matrix reconstructions (625 matrices × three vector pairs). Python independently enumerates loop bodies, performs direct multiplication, computes iterative recurrence and checks exact rational factorizations. JavaScript independently compares direct products, recursive counts and factored coefficient matrices. Validation covers zero, negative, singular and nonintegral or out-of-range inputs.
- Simulated UI checks: four independent resets, altered matrices, same product, recursion cost crossover and base case, bilinear ranks 0/1/2, invalid inputs, 13 recursion depths and 32 growth sizes PASS. Simulated DOM is not actual browser rendering.
- Internal local links, assets and anchors: 175/175 across 12 HTML pages, unique element IDs; all JavaScript syntax checks PASS. Original 1200 × 630 social preview generated from exact computed counts, visually inspected.
- 83 previous files byte-identical, eight documentation/homepage/manifest files modified, nine new files, 100 total. All previous nine lesson pages, mathematical cores, tests, media and licenses remain unchanged. The owner confirmed the proposed documentary should use verified mathematical computations wherever possible.
- Scope: exact loop counts, fixed 2×2 classical and Strassen identities, full powers-of-two recursive scalar arithmetic counts with no cutoff, and rank-certified rational scalar bilinear forms. Counting only products or counting additions and products with equal weight is not a timing, memory or bit-complexity benchmark. The research preprint's reported exponent 9/4 is attributed, not independently validated. No general optimal matrix multiplication exponent or general tensor rank theorem is established.
- Owner browser acceptance: 10/10 PASS, reported December 29, 2026, with accompanying screenshots. This is the owner’s actual browser acceptance of the exact candidate archive SHA-256 `152acf96c567ee092e25895dd5abc992df4cd42a4eeea52969b562ae0ff7371a`, not an independent assistant browser-rendering run. All lesson pages, mathematical sources, tests and media remain byte-identical to the accepted candidate. No remote writes, commits, pushes or user development-directory modifications.

## Owner browser acceptance — 10/10 PASS

The owner reported all ten checks passed in the separately extracted candidate. All laboratories have independent reset controls.

1. Homepage: v0.10.0 candidate; open ATG-10.
2. A: Reset growth. Counts 8, 64, 512. Set n=16: 16, 256, 4096. Doubling factors 2, 4, 8.
3. A: set n=1: all three counts 1. Set n=0: validation message. Reset.
4. B: Reset multiplication. Classical and Strassen outputs (19,22), (43,50), match PASS. Counts 8 and 7 products, 4 and 18 add/subtract.
5. B: change A00=0, output rows (14,16), (43,50), match PASS. Reset.
6. C: Reset recursion. k=3, side 8, total 960 vs 2017, Classical fewer counted operations.
7. C: set k=10: side 1024, totals 2146435072 and 1971035287, Strassen fewer. Set k=0: both total 1, Tie. Reset.
8. D: Reset bilinear form. Minimum 1, determinant 0, four direct terms, both values 45.
9. D: set C11=2: rank/minimum 2 and both values 60. Set all four C entries to 0: rank/minimum 0 and both values 0, no factor terms. Reset.
10. Verify all four resets, narrow-window usability and previous nine lessons.

Release finalization complete; separate manual commit and push authorization are required.

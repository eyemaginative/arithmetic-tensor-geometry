# ATG v0.12.0 · Release verification

## Browser acceptance and release scope

On December 29, 2026 the owner reported **10/10 PASS** for the ten candidate checks below. The supplied screenshots agree with the expected values. The owner's report covers the hands-on keyboard, narrow-window and regression checks. The independent interface tests used a simulated DOM. This record does not claim a second graphical browser run or public deployment.

- Accepted candidate ZIP SHA-256 was `b396d46d614469f4bd2e4216d1f249d2e1fd0448ea947312014036352a37a759`.
- The supplied ATG-12 CSV matched both implementations byte for byte. Its 900 ordered pairs were also checked individually against the smallest prime from 2, 3 and 5 dividing both coordinates, or zero if none did. A total of 576 passed, with 225, 75 and 24 first failures respectively. The revised design recovers 99 more pairs. The original CSV has one header and 900 data rows. Spreadsheet row 161 reads `6,10,2`.
- Independent calculations confirmed that (3,3) is recovered and (6,6) still fails at 2. The ATG-11 preset at t = 21.02204 gives a magnitude near 4.106586 × 10⁻⁷ at depth 64. These checks supplement the screenshots.
- The release changes only `CHANGELOG.md`, `PUBLISHING.md`, `README.md`, `ROADMAP.md`, `VERIFICATION.md`, the two version labels in `docs/index.html` and `SHA256SUMS.txt`. The other 116 files, including all twelve lesson pages, are identical to the accepted candidate.

## Ten owner browser checks

The following steps record the accepted behavior. To repeat them on the release, extract into a fresh directory and open `docs/index.html`. The laboratories run offline.

1. **Homepage and navigation.** Confirm the version label (“v0.12.0” on the release), all twelve curriculum links, the review page and the direct ATG-12 link. Navigate from ATG-11 to ATG-12 and back.
2. **A · Rational and reduced cuts.** Reset A. Expect m = 6, p = 2, rational (2, 2, 2), reduced (1, 2, 2), height 6 and minor gcd 6. Switch to p = 5 and both profiles agree.
3. **A · Norms and zero.** Select N(1 + √2) for m = −1 and height 1. Select Merge for m = 0. Both profiles are (1, 2, 2), height 1 and minor gcd 0. N(3 + √3) restores m = 6. Enter 1000 to see validation. Reset.
4. **B · Stability.** Reset B. Expect new coefficient 8, valuation 1 → 3 and an inconclusive guarantee. Change k to 2 for 10, 1 → 1 and a guarantee. Set k = 1 and h = −3 for 0 and valuation ∞. Both first cuts still have rank 1 modulo 2. Reset.
5. **C · Counterexamples.** Reset C. With B = 12 and p = 3, expect four drops, first witness (1, 3) and 32 unequal unordered pairs. B = 2 yields no witness. B = 121 triggers validation. Reset.
6. **D · Full period.** Reset D. With N = 30 and P = 5, expect 576/900, observed and full-period fractions 16/25, gap 0. The first-failure counts for 2, 3 and 5 are 225, 75 and 24. Inspect (6,10) and (2,3) using the grid or number fields.
7. **D · Design change and export.** With N = 30 and P = 5, scroll below “Period length 30 on each axis” and select “Design experiment · Can changing one sign rescue a pair?”. Expect 675/900, fraction 3/4 and 99 additional recoveries. Set Row m and Column r beside the original grid and read the revised result below. The pair (3,3) now succeeds and (6,6) still fails. Save the original CSV, which contains a header and 900 data rows. The third column for (6,10) is 2.
8. **D · Window and validation.** Use the 5 × 5 preset. Expect 19/25 versus 16/25 and gap 3/25. “Test through 7” gives 565/900 with period 210 and gap 37/44100. Enter N = 0 to see validation. Reset. Confirm B and C controls are independent of D.
9. **Earlier lessons.** In ATG-01 blank a contraction coordinate and confirm a warning replaces the old result. Reset to 63. In ATG-02 use P then Q at the first site, with the other maps set to identity. Expect (1,1,1) then (1,2,2). In ATG-11 compare the buttons for t = 21 and 21.02204. Expect about 0.02508 and 4.11 × 10⁻⁷. Depth 24 displays a caution. Reset to about 1.12 × 10⁻⁷.
10. **Layout and regression.** Open ATG-03 through ATG-10, change a control and reset it in each lesson. Try a narrow window and keyboard navigation. Confirm the capstone map, scrollable flattening table, eight solutions, four resets and local links remain usable. Check that no numerical results survive invalid inputs in the affected lab.

## Baseline and changes

- The GitHub main commit checked during preparation was [04c5423](https://github.com/eyemaginative/arithmetic-tensor-geometry/commit/04c542396bccc9d11a1e1772ef347fa767638ff2). The [Pages run](https://github.com/eyemaginative/arithmetic-tensor-geometry/actions/runs/52524724158) succeeded. Live inspection confirmed v0.11.0 on the homepage and the ATG-11 default probe. The owner supplied a Facebook preview update. The platform’s cached card was not independently inspected.
- The v0.11.0 release archive had SHA-256 `0cae07df2dcc5e886fb3fa50ea9b5c090a7d54b391fdd0f04d8ee4a71056706e`. Its integrity manifest matched the file fetched from the parent commit, blob `b7ab2fd3fb0e63efb2071db3704202301659e13a`. All 108 listed hashes and 109 ZIP entries passed.
- The release contains 123 files, including the manifest. Compared with the 109-file parent there are 84 identical files, 25 changed files including the manifest and 14 additions. No parent file was removed. All eleven earlier lesson pages were intentionally revised. Earlier images, animation and license files are unchanged.
- No public changes or social posts were made. The review is dated December 29, 2026. Read [the lesson-by-lesson review](docs/review.html) for mathematical changes and the source snapshot.

## Automated checks

- Python 3.12.16, 137 unit tests. Node.js 24.24.0, 21 test scripts. JavaScript syntax checks include external scripts and the two inline lesson programs. Interface tests fire simulated DOM events for all twelve modules. The owner performed the real-browser checks and supplied the original CSV for independent verification.
- All 15 HTML pages parsed. 340 local or project URL references including navigation targets, 20 social links, 13 canonical and Open Graph sets and eight worked exercises in each of 12 lessons. All twelve PNGs have 1200 × 630 dimensions. The original ATG-12 art uses the same first-failure classification as the grid. It can be regenerated as SVG via `node tools/preview.js`.
- Both implementations cover every N or B from 1 through 120 at all six prime cutoffs or search primes. Across 720 surveys, the Node tests check 3,499,320 cells. Cross-language checks compare counts, exact fractions, gaps, redesign counts and witness totals. The five original CSV comparisons cover (1,2), (5,5), (30,5), (30,7), (120,13). The data agree after newline normalization.
- The original design is checked by direct enumeration, gcd and inclusion–exclusion. The new sign is checked by a rank test on the four measurement rows, explicit small-field input/output enumeration and an independent parity count. In the default square, 99 additional pairs pass. The argument assumes noiseless readings over prime fields.
- Additional high-precision tests use mpmath 1.3.0 at 60 decimal digits for 187 complex inputs per depth. The sample grid is specified on the [review page](docs/review.html#numbers). Largest observed complex absolute deviations follow. These are sample statistics only.

| Depth | Python | JavaScript | Python versus JavaScript |
| --- | ---: | ---: | ---: |
| 24 | 0.0725761 | 0.0725761 | 1.06 × 10⁻¹⁴ |
| 32 | 0.00264979 | 0.00264979 | 1.02 × 10⁻¹⁴ |
| 48 | 5.92426 × 10⁻⁷ | 5.92426 × 10⁻⁷ | 1.04 × 10⁻¹⁴ |
| 64 | 4.12361 × 10⁻¹¹ | 4.12378 × 10⁻¹¹ | 1.04 × 10⁻¹⁴ |

## Reproduction

Run `python -B tools/verify.py` from the clean extracted folder. Store any CSV or other extra output outside that folder to preserve the inventory. Run `python -B -m unittest discover -s tests -v` and each `tests/test_*.js` script with Node. For the optional high-precision checks run `python -B tools/compare.py` with mpmath and Node available. No additional Python dependency is required for the ordinary test suite or any lesson.

# ATG v0.3.0 — release verification

- Parent v0.2.0 archive SHA-256: `722c86e8e95440275b9ee87994ceb1d7955777ca5d181d12fba4f0562cfaec52`. All 27 parent manifest entries verified. The reconstructed 28-file Git tree exactly matches the remote tree `8611a27bff0bb04d5a7b3fdd0940b108a902036d` at public commit `68516499b5fec4af22d56ec3d215b5c51dc384a9`. Owner confirmed v0.2.0 browser and Facebook preview after re-scraping.
- Python unittest: 34/34 PASS (9 ATG-01, 12 ATG-02, 13 ATG-03). ATG-03 includes support identity, hull and degenerate cases, sample convergence on reference shapes, translation, rotation, scaling, diagonal price and agreement with ATG-01.
- Node numerical regression: ATG-02 216 map combinations and 11 shear cases PASS. ATG-03 six reference shape cases and 864 scale/rotation/translation combinations PASS, plus support identities, quadrature, validation, price and ATG-01 agreement.
- Node simulated UI event smoke test: PASS for initialization, all seven shape choices, angle, interior site, transformations, dimensions, copies, sample count, four resets and finite SVG attributes. This is a mock DOM and NOT a browser rendering test.
- Local links/anchors/assets: 51/51 PASS; JavaScript syntax PASS. Preview image: original 1200 × 630 PNG, visually inspected. Published ATG-01 and ATG-02 lesson HTML, scripts, media, numerical code, and tests unchanged. No changes to licenses.
- Independent Chromium launch failed because the installed shell wrapper could not locate its browser executable. Real browser rendering and responsive layout were not independently tested by the assistant. Owner reported all 12 browser checks as PASS on December 24, 2026, while noting that they are still learning the arithmetic. This is reported functional acceptance, not independent certification of the mathematical claims. Final homepage label and live Facebook preview remain pending.
- No remote writes; prepared for manual publication subject to separate owner authorization. Formulas refer to the specific planar shared diagonal index and independent tensor-power copies, not a general asymptotic spectrum solver.

## Owner browser acceptance

Open docs/index.html locally; open ATG-03 from the homepage. No installation required.

1. Homepage: v0.3.0 label and new lesson navigation.
2. Default equilateral triangle: P = 3.0000; mean width = 0.9549; normalized Δ = 1.5000; projection at 45° = 0.9659; original price = 1.5000.
3. At angle 0°, directional width = 1.0000; rotating direction moves the interval.
4. Unit square: P = 4.0000; Δ = 2.0000. Add centroid site: 4 hull vertices / 5 sites with unchanged widths.
5. Segment length two: P = 4.0000, Δ = 2.0000. Collinear shape has same Δ. Coincident sites: width, P, Δ and price all zero.
6. Numerical mean width: increase samples to 512; for square, estimate is within 0.00003 of P/π.
7. Translation and rotation: for unit square scale 1, transformed Δ = 2.0000.
8. Scaling: unit square scale 3 gives transformed Δ = 6.0000; scale 0 gives zero.
9. Price: unit square, scale 3, d = 8, n = 2 gives original price 12 and transformed 36; d = 1 gives zero.
10. Reset sites, samples, transformation and price independently; verify the respective controls return to defaults.
11. Responsive layout at narrow mobile width: controls and diagrams visible and usable without page overflow.
12. ATG-01 and ATG-02 regression: open lesson and operate original laboratories.

All 12 checks reported PASS for the candidate. Finalization changes release labels, documentation, and Facebook draft heading only; the complete lesson HTML pages, math code, tests and media are unchanged. Local commit and public push require separate manual owner authorization.

## Hand-check reference

- Unit square: P = 1+1+1+1 = 4; normalized mean width Δ = P/2 = 2. At 0°, projection interval is [0,1]; at 45°, the extreme values are 0 and √2.
- Dimension eight means log₂ 8 = 3. Two independent copies of the unit square have price 2 × 2 × 3 = 12. Tripling the side length makes P = 12, Δ = 6, and the transformed price 36.
- Equilateral side-one triangle: P = 3; ordinary mean width = 3/π ≈ 0.9549; Δ = 1.5. A segment of length two has generalized perimeter 4 and Δ = 2. Coincident sites have Δ = 0.
- The ordinary mean width and normalized mean width have different definitions. The exact geometric identity does not constitute a proof of the general arithmetic tensor geometry research claims.

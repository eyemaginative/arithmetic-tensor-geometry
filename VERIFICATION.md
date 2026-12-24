# ATG v0.4.0 — release verification

- Parent release archive SHA-256: `432c6d2a7f2c5f12e745a58e9805868a9636e524294aa758b2b41256d898ae74`. All 36 parent manifest entries verified; the reconstructed 37-file Git tree exactly matches `8e73c16032ff4691607d7b702ac1dc95a3afa76a` at published commit `bf6f1c922c92e43f22f73c41cf3cfae408f53c73`. GitHub Pages deployment 51604154140 succeeded; live ATG-03 retrieval verified. ATG-03 Facebook preview not reported yet.
- Python unittest: 46/46 PASS (34 prior, 12 new). JavaScript ATG-04: 81 explicit row-support cut profiles and 2,025 exact power comparisons pass. Rank/subrank bounds, diagonal operations, conversion obstruction, rate bounds and validation pass.
- Earlier Node regression: 216 ATG-02 local map combinations, 11 shear cases, 864 ATG-03 transformation cases, and ATG-03 simulated UI pass.
- ATG-04 UI: dependency-free simulated DOM event smoke test passes initialization, seven presets, custom controls, all four resets, cut status, exact powers, rate, root bounds, and finite SVG attributes. Not a browser or layout engine.
- Local links/anchors/assets: 68/68 PASS, JavaScript syntax PASS, original 1200 × 630 social image visually inspected. Previous lesson pages, code, media and tests unchanged. No license changes.
- Owner reported all ten functional browser checks as PASS on December 24, 2026, including responsive layout and prior module regression. The local Chromium executable was unavailable during candidate development; browser rendering was not independently tested by the assistant. Final homepage label, live deployment and social preview remain pending.
- Mathematical scope: fixed three-site tensors over a field; four independent wire dimensions; three cut spectral points and elementary bounds only. A passed cut test is not a conversion proof. Full Strassen duality theorem is cited, not proved or implemented. No remote writes.

## Owner browser acceptance (functional checks, not independent certification of research claims)

1. Homepage: v0.4.0 label, navigate to ATG-04.
2. Default diagonal choices a=2,b=3,n=3 show 5, 6 and 8.
3. Source pair AB dimension 2 has cut profile (2,2,1), target three-way dimension 2 has (2,2,2); cut C is blocked, rate bound 0.
4. Choose source three-way dimension 2 and target three-way dimension 4. Source copies 1/target copies 1 obstruct; set source copies 2, target copies 1: all cuts pass, necessary rate upper bound 0.5.
5. Choose source three pair indices of dimension 2 each; source profile (4,4,4), rank root bounds [4,8], subrank root bounds [1,4].
6. Set source to three-way shared dimension 2, examine source, power 3: rank and subrank power bounds both [8,8], roots both 2.
7. Change target to all dimensions 1: rate displays no finite cut bound; cut success is explicitly not a proof of conversion.
8. Move a source or target dimension slider: diagram, cut profile and derived results update.
9. Verify all four reset buttons.
10. Check narrow-window layout and that the original ATG-01 through ATG-03 modules still function.

All ten checks reported PASS on the candidate. Finalization changes only release labels, documentation, and the Facebook draft heading, with the tested lesson HTML, code, media, and tests unchanged. Local commit and public push require separate owner authorization.

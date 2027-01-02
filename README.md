# Arithmetic Tensor Geometry — Mathematical Learning Library

**Release v0.12.0 · 12 lessons · 96 worked exercises**

An independent, offline learning library about tensors, geometry, arithmetic and computation. This release completes the twelve-lesson curriculum and revises all eleven earlier lessons. The owner reported all ten browser checks passed on December 29, 2026. See the [verification record](VERIFICATION.md) for the tested examples and the [publication procedure](PUBLISHING.md) for the separate commit and push steps.

Open [the learning library](docs/index.html) after extracting the full archive. Start with ATG-01 or [jump to the capstone](docs/lessons/ATG-12/index.html). A modern browser with JavaScript and BigInt is sufficient. The labs use local assets, without tracking or external requests. Research links open external sources when selected.

## Companion Laboratories

[Spherical Computer](https://eyemaginative.github.io/arithmetic-tensor-geometry/labs/spherical-computer/) is the first independent extension of the twelve-lesson course. Fly a spherical triangle, compare two opposite docks and test where a pair of measurements loses information. The network challenge uses twelve vertices and six arithmetic settings.

Open [the standalone lab](docs/labs/spherical-computer/index.html) offline and select **Run checks**. The lab uses no external scripts or stored player data. The proof, 90-second presentation and source credits are on the page. To compare all 48 network cases with the course arithmetic, run `node tests/test_spherical_computer.js` from the repository root.

[Golden Network](https://eyemaginative.github.io/arithmetic-tensor-geometry/labs/golden-network/) follows two messages from the vertices of the icosahedron to six paired meters. Hold the wiring and inputs fixed as you change the clock. At weight 24 with the sum-and-right meter, each attainable reading identifies a single input on clocks 2, 3, 5, 7, 11 and 13. On clock 23 the rank is seven, so each attainable reading admits 23⁵ = 6,436,343 inputs.

Open the [offline experiment](docs/labs/golden-network/index.html) and choose **Run checks**. Run `node tests/test_golden_network.js` to test the model and inverse solver across 350 settings.

[The Silent Prime](https://eyemaginative.github.io/arithmetic-tensor-geometry/labs/the-silent-prime/) predicts which clocks hide a change. For sum and right at weight 24 the exceptions are 23, 29 and 571. Weight 32 covers all three and the six original clocks. Its own exceptions are 31, 37 and 1,019. Any fixed nonnegative integer weight has at least one exceptional prime in this one-step model.

Open the [offline lesson](docs/labs/the-silent-prime/index.html) and select **Run checks**. Use `node tests/test_the_silent_prime.js` to verify all 11,286 settings independently.

[Reconstruction Chamber](https://eyemaginative.github.io/arithmetic-tensor-geometry/labs/reconstruction-chamber/) distinguishes repairing an erased reading from recovering the sender. A total can replace a lost reading while 6,436,343 messages still fit on clock 23. Give two vertices at distance two weight 3 and the rest weight 2. This network has determinant 1. With the sum-and-right meters and one extra total, it tolerates any one known scalar erasure on every prime clock.

Open the [offline lesson](docs/labs/reconstruction-chamber/index.html) and choose **Run checks**. Run `node tests/test_reconstruction_chamber.js` independently to check all 66 placements, 18 outage certificates and 18,639 single-outage cases across 171 primes.

[The Reversible Observatory](https://eyemaginative.github.io/arithmetic-tensor-geometry/labs/the-reversible-observatory/) shows how two registers make an otherwise irreversible update reversible. At weight 1 on clock 2 two ordinary updates erase every input. A different rule keeps enough information to reverse each step. Compare all 792 five-input sets on clock 23 at weight 24. Exactly 192 identify the sender. Then carry a tangent arrow around two triangles and compare histories with the same final heading.

Open the [offline lesson](docs/labs/the-reversible-observatory/index.html) and choose **Run checks**. Run `node tests/test_the_reversible_observatory.js` to verify 4,096 binary starts, 40,698 combinations of arithmetic, weights and time, and all 16 two-loop routes.

[The Geometric Engine](https://eyemaginative.github.io/arithmetic-tensor-geometry/labs/the-geometric-engine/) compares how five saved readings reach a receiver. All 192 layouts that preserve the input on clock 23 at weight 24 have the same 7.5-hop mean for a uniform receiver. Sixty limit the worst delivery to nine hops on the intact graph.

[What survives a change of arithmetic?](https://eyemaginative.github.io/arithmetic-tensor-geometry/labs/conclusions/) concludes the series. With one update, all twelve updated values available and six original coordinates saved, 512 of 924 placements work on every prime clock for every known uniform integer weight. The page explains the determinant reduction and the 60 remaining rank checks on clock 5. When only odd primes are allowed, 180 five-copy layouts suffice for every weight. Compare layouts 008 and 009 to see how a move changes both recovery and delivery.

Run `node tests/test_the_geometric_engine.js` and `node tests/test_companion_conclusions.js` to recompute the results. The [reference ZIP](docs/labs/conclusions/companion-results.zip) contains five CSV files and a standalone verifier. Extract it into a separate folder and run `node verify.cjs` there. The interactive pages work offline.

## The capstone

Do equal cut ranks over the rationals guarantee equal cut ranks after reduction? Construct one integral tensor family, find a counterexample, and prove the exact criterion. Apply it to a pair of noiseless measurement devices. The default grid tests all 900 ordered pairs. A change of one sign increases the number of recoverable pairs from 576 to 675. The lesson explains why.

The [review by lesson](docs/review.html) documents the revisions, links to specific research editions and shows sampled numerical errors. Classroom proofs and computations have narrower scope than the cited research. No independent verification of those general theorems is claimed.

## Course and project files

- [Public website](https://eyemaginative.github.io/arithmetic-tensor-geometry/)
- [ATG-01 source](docs/lessons/ATG-01/index.html)
- [ATG-02 source](docs/lessons/ATG-02/index.html)
- [ATG-03 source](docs/lessons/ATG-03/index.html)
- [ATG-04 source](docs/lessons/ATG-04/index.html)
- [ATG-05 source](docs/lessons/ATG-05/index.html)
- [ATG-06 source](docs/lessons/ATG-06/index.html)
- [ATG-07 source](docs/lessons/ATG-07/index.html)
- [ATG-08 source](docs/lessons/ATG-08/index.html)
- [ATG-09 source](docs/lessons/ATG-09/index.html)
- [ATG-10 source](docs/lessons/ATG-10/index.html)
- [ATG-11 source](docs/lessons/ATG-11/index.html)
- [ATG-12 source](docs/lessons/ATG-12/index.html)
- [Curriculum and future projects](ROADMAP.md)
- [Research notes](research/README.md)
- [Verification and ten browser checks](VERIFICATION.md)
- [Manual publication procedure](PUBLISHING.md)

## Reproduce the work

Run from this directory with Python 3.10 or later. The first command checks the full extracted package. The third compares two exact counts. The last writes the original grid to standard output.

```text
python -B tools/verify.py
python -B -m unittest discover -s tests -v
python -B -m atg.capstone 30 5
python -B -m atg.capstone 30 5 --csv
```

The browser math and simulated interface tests use Node.js. Run each file matching `tests/test_*.js`. The optional `python -B tools/compare.py` compares both implementations and regenerates reference samples with mpmath. The course and ordinary tests need no third-party Python packages. The preview generator `node tools/preview.js` writes a self-contained SVG to standard output.

Original software is available under [MIT](LICENSE-MIT). Original educational materials use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [scope and attribution](LICENSE.md). No third-party manuscript is redistributed.

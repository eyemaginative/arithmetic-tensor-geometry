# Arithmetic Tensor Geometry — Mathematical Learning Library

An independent educational project for learning tensors, geometry and arithmetic through derivations, interactive laboratories and reproducible computation.

**Release v0.11.0** — ATG-01 through ATG-10 preserved; ATG-11 added; one further module planned. All ten owner browser checks passed. Manual publication authorization remains required.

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
- [Curriculum](ROADMAP.md)
- [Research notes](research/README.md)

Open `docs/index.html` locally, or serve `docs/` using `python -m http.server --directory docs 8080`. No dependencies or credentials are required. Run `python -B -m unittest discover -s tests -v` from the project root (Python 3.10+); optionally run `node tests/test_networks.js`, `node tests/test_geometry.js`, `node tests/test_spectrum.js`, `node tests/test_numberfields.js`, `node tests/test_padics.js`, `node tests/test_adeles.js`, `node tests/test_arithmetic_tensors.js`, `node tests/test_stability.js`, `node tests/test_complexity.js`, and `node tests/test_zeta.js` for the browser mathematics.

The original three browser labs cover tensor products, shared indices, contraction and planar shared-index geometric price. ATG-02 adds matrix contraction, internal basis change and local maps with exact flattening ranks. ATG-03 adds projections, support functions, convex hulls, ordinary and normalized mean width, numerical integration, geometric invariance, and planar shared-index prices. ATG-04 adds diagonal operations, wire-product cut profiles, exact integer copy comparisons and simple rank/subrank bounds. ATG-05 adds exact quadratic field arithmetic, conjugation, norm, trace, minimal polynomials, rational norm-one conics and finite-field enumeration. ATG-06 adds exact p-adic valuations and distances, finite compatible residues, nested residue classes, ultrametric tests and finite root lifting. ATG-07 adds the rational product formula, restricted-product examples of adeles and ideles, the Chinese remainder theorem and a finite-place weak approximation construction. ATG-08 adds matrix reduction over prime fields, three-index cut ranks, classical coordinate projective height and exact simultaneous real/modular error tests. ATG-09 adds nearest integer congruence, determinant valuation stability, scalar inverse sensitivity and exact repeated error bounds. ATG-10 adds exact operation growth, Strassen matrix multiplication, recursive counts and scalar bilinear rank. ATG-11 adds finite zeta sums and Euler products with analytic tail estimates, two real Dirichlet characters and L-series, and bounded numerical complex zeta probes with an Euler-transformed eta series. Its numerical values are floating-point approximations, not certified intervals or zero proofs. These are educational demonstrations, not general tensor optimization solvers or proofs of advanced research claims.

Licensing: original software under [MIT](LICENSE-MIT); original educational material under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [license scope and attribution](LICENSE.md). Third-party works retain their respective terms; no third-party manuscript PDFs are redistributed.

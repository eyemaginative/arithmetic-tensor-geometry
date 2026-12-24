# Arithmetic Tensor Geometry — Mathematical Learning Library

An independent educational project for learning tensors, geometry and arithmetic through derivations, interactive laboratories and reproducible computation.

**Release v0.3.0** — ATG-01 and ATG-02 preserved; ATG-03 added; nine further modules planned.

- [Public website](https://eyemaginative.github.io/arithmetic-tensor-geometry/)
- [ATG-01 source](docs/lessons/ATG-01/index.html)
- [ATG-02 source](docs/lessons/ATG-02/index.html)
- [ATG-03 source](docs/lessons/ATG-03/index.html)
- [Curriculum](ROADMAP.md)
- [Research notes](research/README.md)

Open `docs/index.html` locally, or serve `docs/` using `python -m http.server --directory docs 8080`. No dependencies or credentials are required. Run `python -B -m unittest discover -s tests -v` from the project root (Python 3.10+); optionally run `node tests/test_networks.js` and `node tests/test_geometry.js` for the browser mathematics.

The original three browser labs cover tensor products, shared indices, contraction and planar shared-index geometric price. ATG-02 adds matrix contraction, internal basis change and local maps with exact flattening ranks. ATG-03 adds projections, support functions, convex hulls, ordinary and normalized mean width, numerical integration, geometric invariance, and planar shared-index prices. These are educational demonstrations, not general tensor optimization solvers or proofs of advanced research claims.

Licensing: original software under [MIT](LICENSE-MIT); original educational material under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [license scope and attribution](LICENSE.md). Third-party works retain their respective terms; no third-party manuscript PDFs are redistributed.

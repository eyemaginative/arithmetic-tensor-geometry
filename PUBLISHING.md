# Publication policy — v0.2.0

This cumulative release is approved for manual publication by the project owner. The parent public commit is `06a64b53648005871bf63f5683fd38feddb0c59c` (v0.1.0).

- Extract into a separate release directory. Do not overwrite development source or the existing publication clone.
- Verify SHA256SUMS.txt against the independently supplied manifest hash and every listed file. Run `python -B -m unittest discover -s tests -v` and `node tests/test_networks.js` if tools are already installed.
- Use a fresh, isolated clone of the public ATG repository. Check the exact parent commit, stage only the release inventory, and verify the staged Git tree against the supplied release tree hash.
- Review the staged diff. The owner must separately authorize the local commit and the ordinary fast-forward push to main. No force push, GitHub settings changes or UTT4 access.
- GitHub Pages remains configured for main /docs. After pushing, verify the Pages deployment at the exact new commit, homepage, ATG-02 laboratories, and the original ATG-01 lesson. Check Facebook previews separately before social sharing.

Original software: MIT. Original educational material: CC BY 4.0. See LICENSE.md. No new deployment or social posting is asserted by this package.

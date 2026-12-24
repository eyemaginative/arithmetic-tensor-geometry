# Publication policy — v0.3.0

This cumulative release is prepared for separate manual publication authorization by the project owner. Parent public commit: `68516499b5fec4af22d56ec3d215b5c51dc384a9` (v0.2.0).

- Extract into a separate release directory. Verify SHA256SUMS.txt against the independently supplied manifest hash and every listed file. Open docs/index.html to check the v0.3.0 label.
- Run `python -B -m unittest discover -s tests -v`, `node tests/test_networks.js`, `node tests/test_geometry.js`, and `node tests/test_geometry_ui.js` if tools are installed. The latter is a simulated DOM event test, not a browser.
- Use a fresh isolated clone, verify the parent, stage only the exact manifest inventory and verify the approved Git tree. The owner must separately authorize the local commit and ordinary fast-forward push to main.
- After the push, verify the Pages deployment at the exact commit, homepage and all three lessons. Refresh each new or changed canonical social URL in [Meta Sharing Debugger](https://developers.facebook.com/tools/debug/) (Debug, Scrape Again) after live deployment. Check the preview before sharing.

Original software: MIT. Original educational material: CC BY 4.0. No automatic commits, pushes, changes to GitHub settings, social posting, or UTT4 access.

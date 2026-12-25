# Publication policy — v0.7.0

This cumulative release passed owner browser acceptance and is prepared for separate manual publication authorization by the project owner. Parent public commit: `78bbc0de9ba5adb69b9ef87739f8e1b62a4b4d98` (v0.6.0).

- Extract into a separate release directory. Verify SHA256SUMS.txt against the independently supplied manifest hash and every listed file. Open docs/index.html to check the v0.7.0 label.
- Run Python unittest discovery and the existing Node tests if tools are installed. Simulated UI tests are not browser rendering tests.
- Use a fresh isolated clone of the public repository. Verify the exact parent, stage only the verified manifest inventory, verify the approved Git tree. The owner must separately authorize the local commit and ordinary fast-forward push to main.
- After the push, verify Pages deployment at the exact commit, homepage and all seven lessons. Refresh the new or changed canonical social URLs using [Meta Sharing Debugger](https://developers.facebook.com/tools/debug/) (Debug, Scrape Again) after live deployment; verify the preview before sharing.

Original software: MIT. Original educational material: CC BY 4.0. No automatic commits, pushes, GitHub settings changes, social posting, or UTT4 access.

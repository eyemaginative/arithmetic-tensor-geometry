# Manual publication · v0.12.0

The owner reported 10/10 browser checks passed on December 29, 2026. This package is ready for manual review. The owner retains separate control of the local commit and public push.

## Verify the release locally

1. Compare the supplied SHA-256 digest with the ZIP. Extract into a fresh directory outside the development folder and any publication clone. Verify the separate manifest digest and all 122 listed files. The manifest is the 123rd file.
2. Open `docs/index.html` and confirm the header reads “Independent mathematical education · v0.12.0” and the footer includes “ATG v0.12.0”. Check the ATG-12 and review links. The [verification record](VERIFICATION.md) lists the tests and the seven files that changed after browser acceptance.
3. Keep local downloads, including experimental CSV files, outside the release folder. Reproduce the package checks using the commands in [README.md](README.md).

## Stage, review and authorize

1. Use a fresh isolated clone of [the public repository](https://github.com/eyemaginative/arithmetic-tensor-geometry). Confirm the origin and check that main still points to the expected v0.11.0 parent `04c542396bccc9d11a1e1772ef347fa767638ff2`. Verify the parent inventory of 109 files. Review any intervening changes before proceeding if the parent differs.
2. Stage only the verified release inventory. Compare all 123 staged paths, file modes, bytes and the Git tree against the release. Expect 25 modified files, 14 additions, 84 unchanged files and no deletions relative to v0.11.0.
3. Review the staged changes and homepage label before authorizing a local commit. Verify the resulting parent and tree. The owner must separately authorize an ordinary fast-forward push of the verified commit to main. Never force-push.
4. After publication, verify the remote commit, the Pages run for that commit, the live homepage, all twelve lessons, the review page and preview image. Check the [ATG-12 canonical URL](https://eyemaginative.github.io/arithmetic-tensor-geometry/lessons/ATG-12/) in the [Sharing Debugger](https://developers.facebook.com/tools/debug/) and refresh the cache before using the [social draft](social/facebook/ATG-12.txt).

This archive has no automatic publication step. Software remains MIT and original educational content remains CC BY 4.0.

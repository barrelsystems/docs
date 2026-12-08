# Dependency patches

## TypeDoc 0.28.20

The patch backports the glob-recursion change proposed in [TypeDoc PR 3151](https://github.com/TypeStrong/typedoc/pull/3151) at commit `529c39478acca1a1e7a9901bdf70c48a04696279`. It uses the public partial-match API, preserving negated-pattern traversal, so the scoped dependency override can select fixed minimatch 11.

Remove the patch and scoped override when a compatible TypeDoc release contains this fix. The reference-generation regression and full site build must continue to pass.

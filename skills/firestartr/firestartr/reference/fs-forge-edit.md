# fs-forge Edit Reference

Address claims as `<Kind>-<name>`.

## Read an existing claim

`edit <Kind>-<name>` with no mutating flags is the preferred way
to read a claim: it goes through the claims-map instead of hand-rolling a
`gh api` path lookup, and prints the current claim YAML to stdout. Fall back
to `gh-cookbook.md`'s "Read a file" only if the claims-map lookup itself is
unavailable.

## Edit an existing claim

Mutation flags: discover as for `create` (`fs-forge-mutation-shared.md`), with
`npx @firestartr/fs-forge-cli@{version} create <kind> --help --json` for the
target kind. `edit --help --json` mixes every kind's flags: don't use it.

Without `--commit`:

```bash
npx @firestartr/fs-forge-cli@{version} edit <Kind>-<name> \
  --<flag>=<value> ... \
  --unset <dotted.path> ... \
  --diff --show-defaults
```

`--diff` prints a Claim diff to stderr, not a relation tree. Always add `--show-defaults`: the after side includes repo defaults (`fs-forge-mutation-shared.md`). With `--json`, see `schema show MutationDiff` (`fs-forge-cookbook.md`); without `--show-defaults`, `--diff --json` emits a flat `ClaimDiff[]` of `{path, before, after}`. `--commit` publishes (`fs-forge-mutation-shared.md`):

```bash
npx @firestartr/fs-forge-cli@{version} edit <Kind>-<name> \
  --<flag>=<value> ... --commit
```

If the field you need isn't exposed by `--help --json` (e.g. editing one
element inside an array of objects without recomputing the whole array), fall
back to a hand edit landed with `apply -f` (`../playbooks/edit-claim.md` → "Manual fallback").

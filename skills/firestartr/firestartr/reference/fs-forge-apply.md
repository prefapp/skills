# fs-forge Apply Reference

`apply -f` lands a claim file you wrote by hand: an offline `create` file, or a hand edit of a whole claim. It is not `app apply` (`../playbooks/deploy-service.md`), which applies an App plan from an inputs file.

## Land a claim file

`apply` runs the same validation as `validate -f`; don't run `validate` first. Without `--commit`:

```bash
npx @firestartr/fs-forge-cli@{version} apply -f {claim-file} [--path {path}]
```

With `--commit` and the audit-issue flags (`fs-forge-mutation-shared.md`):

```bash
npx @firestartr/fs-forge-cli@{version} apply -f {claim-file} [--path {path}] --commit \
  --create-issue --issue-title "{goal}" --issue-body "{what the client asked for}"
```

Provisioning is the same as `create`/`edit --commit`.

## Create or update

The claims map decides, keyed by `<Kind>-<name>` from the file. A known key updates the claim at its claims-map path. An unknown key creates it at the kind's deterministic path. So a create file whose name already exists overwrites that claim, and a changed `name` creates a second claim. For an offline create, pre-check uniqueness first (`../playbooks/create-claim.md` Step 2). For a hand edit, keep the original `<Kind>-<name>` so the file updates the existing claim.

## `--path`

Required for a new SecretsClaim or TFWorkspaceClaim: a normalized `claims/.../{name}.yaml` path. Any other kind needs none. Where the claim already exists, `--path` must equal its path.

## Published content

The CLI publishes its own serialized form of the file, so the file's comments and key order are not kept.

## Output without `--commit`

The claim goes to stdout. The target goes to stderr, as `Would create <Kind>-<name> at <path>` or `Would update <Kind>-<name> at <path>`, only when the claims repo can be read. If it cannot, stderr says `Could not read the claims repo: ...`, or prints nothing when no org resolves. Without the target line, create versus update is unknown.

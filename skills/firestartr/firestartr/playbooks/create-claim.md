# Create Claim Playbook

Author with `create`; land via `lifecycle` (`--commit` now, or the offline file through `apply -f`). Policy: `../reference/reference.md`; kind facts: `kinds show <id> --json`.

## Fresh construction

Construct from the request and policy (`../reference/reference.md`): derive name, provider identity and refs from those, not another claim.

"Like X": read X (`../reference/fs-forge-edit.md` → "Read an existing claim") for kind and requested likeness (Feature names, visibility); don't copy its YAML or hand-copy a claim file.

Plan = `create` output with requested fields, required identifiers and policy defaults. Never inherit credentials, vars, Features, annotations, provider settings (sync, org permissions, merge, technology), or `tfStateKey`; omit unless requested. Apply documented policy defaults (e.g. ComponentClaim/UserClaim `sync`); platform defaults are not baked in (`../reference/fs-forge-mutation-shared.md` → "Claim defaults").

## General flow (all kinds)

### Step 1: Discover flags

`create <kind> --help --json` (`../reference/fs-forge-mutation-shared.md`).
Map client answers + policy defaults onto FlagSpec paths.

### Step 2: Pre-check uniqueness

`preflight --create` (`../reference/fs-forge-preflight.md`, which also covers kinds with a null `preflight`). Claim conflict → tell client, suggest `edit`; provider conflict → stop (no import).

### Step 3: Build the claim in one invocation

```bash
npx @firestartr/fs-forge-cli@{version} create <kind> \
  [--<schema-org-flag>={org}] \
  --<flag>=<value> \
  ... \
  --show-defaults --json \
  > {preview-file}
```

`--<schema-org-flag>` is the kind's schema org field if it has one
(`../reference/fs-forge-mutation-shared.md` `{org}` passthrough). No
output flag; redirect stdout to `{preview-file}`, a `mktemp` path outside the
repo (one per claim, reused in Step 4). stdout is only the claim `--commit` writes; stderr is
`{"fields": [{path, value, origin}]}` with origin `flag`, `schema-default`,
`derived` or `org-default`. `--show-defaults` needs network and GitHub auth; for a fully offline artifact,
use `--diff --json` instead (no `org-default` fields). For `requiresPath: true`, discover the destination convention from existing claims; if none exists, ask the client for a normalized `claims/{...}/{name}.yaml` path. Pass `--path` on `--commit` only for these kinds; others reject it. Complex arrays/unions: temp JSON file + FlagSpec
`.json` escape-hatch `path`, passed verbatim.

```bash
npx @firestartr/fs-forge-cli@{version} validate -f {preview-file}
```

Fix errors before proceeding.

> **Check this first:** `validate -f` passing but `--commit` still
> rejecting the claim: see
> `troubleshooting.md#fs-forge-cli-command-failures`.

### Step 4: Land

The plan is Step 3's fields by origin: what the client set, what the schema and CLI fill, and what the platform will also apply (`org-default`).

- **Landing now:** `lifecycle`'s fs-forge-managed flow, with Step 3's command minus `--show-defaults --json` and the stdout redirect (the output and provisioning URL then print).
- **Offline artifact:** hand Step 3's validated `{preview-file}` to `lifecycle`'s `apply -f` route (`../reference/fs-forge-apply.md`); for `requiresPath: true` kinds pass `--path`.

## Repository → ComponentClaim

**Ask for** (defaults: `../reference/reference.md`): description, owner, system,
visibility, branch strategy, features.

**Verify first:** `owner` and `system` exist; offer to create them if not.

`features`: one inline `--feature` per Feature (`../reference/fs-forge-features.md` → "Inline, unvalidated alternative"), not the `.json` hatch.

## User → UserClaim

**Ask for** (defaults: `../reference/reference.md`): display name, email, role
(`admin`/`member`), teams to add.

Teams named → add the user to each `GroupClaim`'s root-level `members`
(`edit-claim`) after the user is provisioned (`../reference/fs-forge-hydrate.md`,
users before groups).

## Team → GroupClaim

`members` is optional: omit the flag unless the client names members.

Always pass `--providers.github.name=<claim name>`, `--providers.github.org`
and `--providers.github.privacy`: PR Verify requires `name`, the CLI does not
derive it, and any `providers.github` flag stops the org defaults merging, so
`--show-defaults` then shows no `org-default` rows. Before Step 3, take org and
privacy from `npx @firestartr/fs-forge-cli@{version} defaults show group`.

Non-slug name: `../reference/reference.md` naming rules (`name` slug;
`profile.displayName` / `providers.github.name` keep the original, so pass
the original as `--providers.github.name`).

## TF workspace → TFWorkspaceClaim

**Ask for** (defaults: `../reference/reference.md`): name; workspace name (`providers.terraform.name` may differ; propose claim name); module, values (from its `variables.tf`), policy.

Required beyond the shared flow: terraform `name`, `source`, `values.json`
(`{}` when the module takes no inputs), and `context.providers.json` (`[]`
when no provider context is needed).

Module source and discovery: `../reference/reference.md` → "Terraform modules"; commands: `../reference/gh-cookbook.md`. Pass values through the discovered terraform-values `.json` hatch (Step 1).

`--commit` is mandatory (no offline artifact); choose `--path` as in Step 3.

# Edit Claim Playbook

Change an existing claim via `fs-forge edit` (`../reference/fs-forge-edit.md`), then `lifecycle`. Hand-edit the file and land it with `apply -f` only when `edit` flags cannot reach a field.

## Primary flow: `fs-forge edit`

### Step 1: Read the current claim

`edit <Kind>-<name>` with no mutating flags prints the full
current YAML.

### Step 2: Discover flags

`create <kind> --help --json` for the target kind (`../reference/fs-forge-edit.md`).

### Step 3: Plan command

Run the `edit` command from `../reference/fs-forge-edit.md` with Step 2's flags; fix validation errors. The Claim diff is the plan.

> **Check this first:** an unexpected diff, or a rejected `--commit`;
> see `troubleshooting.md#fs-forge-cli-command-failures`.

### Step 4: `--commit`

See `../reference/fs-forge-mutation-shared.md`'s `--commit` warning.

Array fields (e.g. `members`) replace entirely: rebuild from Step 1 (`../reference/fs-forge-mutation-shared.md`).

## Team membership (GroupClaim)

`members` is a **root-level** array of `user:{username}` references, never under
`providers.github`, never under `spec`.

- **Add:** append `user:{name}` to current `members` and pass the **whole** array. Each user needs a provisioned UserClaim (`../reference/fs-forge-hydrate.md`, users before groups); if absent, create it first.
- **Remove:** drop entries from current `members` and pass the whole remainder; if empty, use `--unset members`.
- **List / check:** Step 1's read suffices; no PR.

For several teams, use one `edit` per `GroupClaim`, each with its own loop and provision run.

## Repository permissions (ComponentClaim)

Wrong field level triggers "must NOT have additional properties".

| Field | Level | Format | Purpose |
|---|---|---|---|
| `owner` (required) | root | `user:` or `group:` | primary owner |
| `maintainedBy` | root | `user:` / `group:` / `collaborator:` | extra maintainers |
| `platformOwner` | root | `user:` or `group:` | platform/infra team |
| `additionalRules` | `providers.github` | `{path, owners[]}` | CODEOWNERS entries |
| `overrides.additionalAdmins` | `providers.github.overrides` | `collaborator:{login}` | external admin |
| `overrides.additionalWriters` | `providers.github.overrides` | `collaborator:{login}` | external write |
| `overrides.additionalReaders` | `providers.github.overrides` | `collaborator:{login}` | external read |

Rules:
- `owner` is required: you can change it, never unset it.
- `maintainedBy`, `additionalRules[].owners`, `owner`, `platformOwner` reference
  in-org users/groups (must have claims). Only `overrides.*` and `maintainedBy`
  accept `collaborator:`: external logins that need **no** UserClaim.
- Read arrays before editing; empty array → `--unset` its path, not `[]`.
- Change collaborator permission by moving them between `additional*` arrays; pass whole arrays.

## TFWorkspaceClaim

Values, module and policy land only via `--commit`, as for create (`create-claim.md` TF workspace section).

- **values:** Step 1 is the current object. Rebuild it from the module's
  `variables.tf` plus the client's changes; pass through the discovered
  `.json` hatch.
- **module:** in-place. Discover the new module
  (`../reference/gh-cookbook.md` → "Discover Terraform modules"), rebuild
  values from the new `variables.tf`, extra confirmation because inputs
  change. `inline`: `../reference/reference.md` → "Terraform modules".
- **policy:** flag change. Hierarchy in `../reference/reference.md`.

## Any other field

Any kind: Steps 1-4 above. Field kind/level/format: `../reference/reference.md`.

## Features (ComponentClaim)

Don't recompute `features[]` by hand: use `features add`/`edit`/`remove`/`list` (`../reference/fs-forge-features.md` → "Feature CRUD"). `list` is read-only; `add`/`edit`/`remove` mutate. Inline `edit --add-feature`/`--remove-feature` only per that file's "Inline, unvalidated alternative" section.

## Manual fallback

Only if `edit` flags cannot reach the field (e.g. one array-of-objects element without dedicated CRUD, via `.json`): read (`../reference/gh-cookbook.md` → "Read a file"), edit, write the **whole** file preserving everything else, then land it with `apply -f {claim-file} --commit` through `lifecycle` (`../reference/fs-forge-apply.md`). Built-in `edit` commit cannot land hand edits.

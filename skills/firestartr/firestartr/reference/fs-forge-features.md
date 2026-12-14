# fs-forge Features Reference

ComponentClaim-only: discover, attach, edit, and remove Feature references.

## Discovering the feature catalog

Names, READMEs, schemas, versions and changelogs: `../playbooks/feature-advisor.md`.

## Feature CRUD (ComponentClaim only)

Dedicated subcommands mutate one `features[]` entry at a time. Positional `<component>` is the **bare** name, not `ComponentClaim-<name>`. Targets:

- `<component>`: resolved through the claims-map as
  `ComponentClaim-<component>`.
- `-f {claim-file}`: a local ComponentClaim YAML file; skips the claims-map.

All four subcommands error if the claim isn't a ComponentClaim.

### Add / edit: schema-derived `args.*` flags

```bash
npx @firestartr/fs-forge-cli@{version} features add --name <feature> --help --json
```

`--help --json` lists `args.*` from the index's current Feature version; the command resolves the pinned version when it runs. The schema that parses and validates `args.*` depends on the pin:

- `features edit <component>` without `--version` or `--ref`: the claim's stored `version` or `ref` pin.
- `--version <v>` or `version: <v>`: version `<v>`.
- `--ref <r>` or `ref: <r>`: `<name>-v<x.y.z>` resolves to a published `<x.y.z>`, and `<name>-v<major>` resolves to the highest published version of that major, or fails if no matching version is published. Any other ref, such as a branch like `main`, a sha, or another Feature's tag, fails with an error naming the Feature and ref and suggests `version:` instead. It never falls back to the index's current version. `validate` fails on a claim pinning a branch or sha the same way.

```bash
npx @firestartr/fs-forge-cli@{version} features add <component> \
  --name <feature> --version <v> \
  --args.<field>=<value> ... \
  --commit
```

- `features add` requires exactly one of `--version` / `--ref`; `features edit` retains the pin when both are omitted.
- `features add` errors on existing name; `features edit` errors on missing name and preserves unpassed `args`, without reapplying schema defaults.
- Schemas cache by Feature name (`FS_FORGE_FEATURE_CACHE_DIR` overrides location); `--refresh` bypasses stale cache.
- Other flags and relationships: each subcommand's `--help --json`.

### Remove / list: no schema resolution

```bash
npx @firestartr/fs-forge-cli@{version} features remove <component> --name <feature> --commit
npx @firestartr/fs-forge-cli@{version} features list <component> --json
```

`remove` needs no `--source`/schema fetch.

## Inline, unvalidated alternative: `create`/`edit`

Use inline flags only with known-valid `args` and no need for schema-derived flags. They do not fetch or validate the Feature schema, so run `validate` before landing (`--refresh` for the latest schema; see "Validating Feature args").

```bash
npx @firestartr/fs-forge-cli@{version} create component ... --feature 'name@1.2.3:{"enabled":true}'
npx @firestartr/fs-forge-cli@{version} edit <Kind>-<name> \
  --add-feature 'name#name-v1:{"enabled":true}' --remove-feature other-name > {preview-file}
npx @firestartr/fs-forge-cli@{version} validate -f {preview-file}
npx @firestartr/fs-forge-cli@{version} edit <Kind>-<name> \
  --add-feature 'name#name-v1:{"enabled":true}' --remove-feature other-name --commit
```

Form: `name@version:{...}` or `name#ref:{...}`; the colon and JSON object are required, including `{}` for no args. `edit` without `--commit` prints the edited claim to stdout: redirect it to `{preview-file}`, a `mktemp` path outside the repo. For `create`, preview and validate the same way (`../playbooks/create-claim.md` Step 3).

## Validating Feature args

`validate -f {claim-file}` (`fs-forge-cookbook.md`) validates all attached Feature args too. Offline with the default source, every attached Feature schema must already be cached; otherwise validation fails.

Pass `--source`/`--refresh` to override the defaults. Plain `validate` reuses a
cached schema by Feature name whatever `--source` says, so add `--refresh` to
check against the latest schema or when switching `--source`:

```bash
npx @firestartr/fs-forge-cli@{version} validate -f {claim-file} --source <source> --refresh
```

Run this after any `--feature`/`--add-feature` inline mutation, since those
skip schema validation at write time.

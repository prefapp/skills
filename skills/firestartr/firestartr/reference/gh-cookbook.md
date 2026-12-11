# gh Cookbook

Prefer a host-provided composite tool when the playbook names one; otherwise use these raw commands.

## Read a file (decoded)

```bash
gh api repos/{claims_repo}/contents/{path} --jq '.content' | base64 -d
```

## Trigger hydration and wait

Each kind has its **own** hydrate workflow, and workflows take different
inputs. Read them from the registry:

```bash
npx @firestartr/fs-forge-cli@{version} kinds show <id> --json   # hydration.{workflow,key,inputs}, stateRepo
```

`hydration: null` means no hydrate workflow. Dispatch by `hydration.workflow`, a
file name: display names carry emoji prefixes, so never match on them.
`hydration.key` is the input that takes the claim name; `hydration.inputs` lists
every input the workflow accepts.

```bash
gh workflow run {hydration.workflow} --repo {claims_repo} \
  --field {hydration.key}={claim-name}      # add --field kind={Kind} when hydration.inputs has kind
sleep 30
gh run list --repo {claims_repo} --workflow {hydration.workflow} --limit 1 \
  --json databaseId,status,conclusion
```

Passing an input the workflow doesn't declare fails HTTP 422. Proceed only when
`conclusion` is `success`.

> **Check this first:** a run that didn't reach `success`; see
> `../playbooks/troubleshooting.md#hydrate-workflow-dispatchexecution`.

## Discover Terraform modules (TFWorkspaceClaim)

Commands for `reference.md`'s Terraform modules section, if sourcing
`remote` from Prefapp's own `prefapp/tfm` (public; discover, don't guess:
`inline` needs none of this):

```bash
# List available modules (dirs under modules/)
gh api repos/prefapp/tfm/contents/modules --jq '.[] | select(.type=="dir") | .name'

# Inspect a module's inputs before authoring values
gh api repos/prefapp/tfm/contents/modules/{module}/variables.tf --jq '.content' | base64 -d

# Latest release tag for a module (tags are per-module: {module}-vX.Y.Z)
gh api repos/prefapp/tfm/tags --paginate --jq '.[].name' | grep '^{module}-v' | head -1
```

Build the `module` field as:
`git::https://github.com/prefapp/tfm.git//modules/{module}?ref={module}-vX.Y.Z`

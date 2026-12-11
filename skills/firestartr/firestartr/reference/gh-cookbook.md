# gh Cookbook

Prefer a host-provided composite tool when the playbook names one; otherwise use these raw commands.

## Read a file (decoded)

```bash
gh api repos/{claims_repo}/contents/{path} --jq '.content' | base64 -d
```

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

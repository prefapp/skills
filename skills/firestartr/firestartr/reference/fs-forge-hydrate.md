# fs-forge Hydrate Reference

`hydrate` dispatches an existing claim's hydrate workflow and waits for the run. The run opens the state PR; `hydrate` does not merge it.

## Hydrate a claim

`<kind>` is the short ID from `kinds --json` or the full `*Claim` name. `<name>` is the claim's name, not its file path; for a group, its normalized slug, not its display name. Run from `context`'s cwd and env (`fs-forge-mutation-shared.md`). The claim must be on the claims repo's default branch.

Without `--commit`, `hydrate` checks the claim exists and prints the workflow and inputs to stderr:

```bash
npx @firestartr/fs-forge-cli@{version} hydrate <kind> <name>
```

`--commit` dispatches on the default branch, waits for the run, then prints JSON with `status`, `runUrl` and, once the run completes, `runId`:

```bash
npx @firestartr/fs-forge-cli@{version} hydrate <kind> <name> --commit
```

`--no-wait` returns after the dispatch with the run unconfirmed; use it only when the client asks.

A GitHub-claim hydrate auto-merges its state PR. Secrets and TFWorkspace claims default to `automerge: false`: merge the PR (`{state_repo}` is the kind's `stateRepo` from `kinds show`, resolved to `OWNER/REPO` as in `reference.md` "Claim → state mapping"), or the resource is not reconciled.

```bash
gh pr list --repo {state_repo} --limit 5
gh pr merge {pr} --repo {state_repo} --squash
```

| Error | Meaning |
|---|---|
| `Claim not found: <Kind>-<name>` | Wrong kind or name, or the claims PR has not merged |
| `<Kind> claims have no hydrate workflow` (`NO_HYDRATE_WORKFLOW`) | The kind's `hydration` is `null` in `kinds show`; nothing to run |
| A failed run | `../playbooks/troubleshooting.md#hydrate-workflow-dispatchexecution` |

## Wait on auto-hydrate

`auto-hydrate.yaml` hydrates a claims PR a person merged outside the CLI. It skips a PR labeled `no-auto-hydrate`, from a fork, or opened or merged by a bot: run `hydrate --commit` for those.

It hydrates the PR's added and modified claims one at a time, modified first, and comments the results on the PR when all are done. Wait for its run, then read the comment:

```bash
gh run list --repo {claims_repo} --workflow auto-hydrate.yaml --limit 10 \
  --json databaseId,displayTitle,status,conclusion \
  --jq '.[] | select(.displayTitle | endswith("PR #{pr}"))'
gh run watch {auto_hydrate_run_id} --repo {claims_repo} --exit-status
gh pr view {pr} --repo {claims_repo} --comments
```

Each claim runs in its own hydrate run, not in the auto-hydrate run. A succeeded claim's line links its hydrate run: the number ending the URL is `{run_id}` for `diagnostics.md`. A failed claim's line has no link: read its `Triggered run ID:` in the auto-hydrate run's log (`gh run view {auto_hydrate_run_id} --repo {claims_repo} --log`). Retry a failed claim with `hydrate --commit` once its cause is fixed. Deleted claims are skipped: they have their own delete workflows (`../playbooks/lifecycle.md`).

## Users before groups

A group's hydrate resolves each `user:` member from the state repo's default branch, so the user's state PR must have merged first. Otherwise the run fails with `Claim UserClaim-<name> not found`. Auto-hydrate runs `groups/` before `users/`, so one PR that adds a user and a group naming them fails on the group. Fix it in order: wait for the user's run and its state PR to merge, then `hydrate group <name> --commit`.

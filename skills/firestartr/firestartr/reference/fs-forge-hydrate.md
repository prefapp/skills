# fs-forge Hydrate Reference

`hydrate` dispatches an existing claim's hydrate workflow and waits for the run. The run opens the state PR; `hydrate` does not merge it.

## When to run it

| Situation | Do |
|---|---|
| `create`, `edit` or `apply -f` with `--commit` | nothing: its provision run hydrates |
| A person merged the claims PR outside the CLI | nothing: `auto-hydrate.yaml` hydrates. Wait on its run ([below](#wait-on-auto-hydrate)) |
| That PR was labeled `no-auto-hydrate`, came from a fork, or was opened or merged by a bot | `hydrate --commit` |
| The claim did not change but its state is stale: drift, a failed hydrate run, a new features version | `hydrate --commit` |

## Hydrate a claim

`<kind>` is the short ID from `kinds --json` or the full `*Claim` name. `<name>` is the claim's name, not its file path; for a group, its normalized slug, not its display name. Run from `context`'s cwd and env (`fs-forge-mutation-shared.md`). The claim must be on the claims repo's default branch.

Dry-run first. It checks the claim exists and prints the workflow and inputs to stderr:

```bash
npx @firestartr/fs-forge-cli@{version} hydrate <kind> <name>
```

Get approval, then re-run with `--commit`. It dispatches on the default branch and waits for the run, then prints JSON with `status` and `runUrl`:

```bash
npx @firestartr/fs-forge-cli@{version} hydrate <kind> <name> --commit
```

`--no-wait` returns after the dispatch with the run unconfirmed; use it only when the client asks.

| Error | Meaning |
|---|---|
| `Claim not found: <Kind>-<name>` | Wrong kind or name, or the claims PR has not merged |
| `<Kind> claims have no hydrate workflow` (`NO_HYDRATE_WORKFLOW`) | The kind's `hydration` is `null` in `kinds show`; nothing to run |
| A failed run | `troubleshooting.md#hydrate-workflow-dispatchexecution` |

## Wait on auto-hydrate

Auto-hydrate hydrates the PR's added and modified claims one at a time, modified first, and comments the results on the PR when all are done. Wait for its run, then read the comment:

```bash
gh run list --repo {claims_repo} --workflow auto-hydrate.yaml --limit 10 \
  --json databaseId,displayTitle,status,conclusion \
  --jq '.[] | select(.displayTitle | endswith("PR #{pr}"))'
gh run watch {run_id} --repo {claims_repo} --exit-status
gh pr view {pr} --repo {claims_repo} --comments
```

Each claim line carries its hydrate run link or its failure. Retry a failed claim with `hydrate --commit` once its cause is fixed. Deleted claims are skipped: they have their own delete workflows (`lifecycle.md`).

## Users before groups

A group's hydrate resolves each `user:` member from the state repo's default branch, so the user's state PR must have merged first. Otherwise the run fails with `Claim UserClaim-<name> not found`. Auto-hydrate runs `groups/` before `users/`, so one PR that adds a user and a group naming them fails on the group. Fix it in order: wait for the user's run and its state PR to merge, then `hydrate group <name> --commit`.

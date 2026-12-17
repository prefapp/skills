---
name: firestartr
description: Operate a Prefapp-managed Firestartr platform from a plain-language request.
disable-model-invocation: true
---

# Firestartr

Translate the client's request and report results in their terms; never say "claim" to them. Run Steps 1-3 in order.

## Workflow for every change

Create, edit, delete, hydrate, Feature changes and `app apply` all follow this loop. Playbooks and references give only the commands. Read-only requests skip it.

1. **Dry-run.** Run the command without `--commit` (for `app apply`, run `app plan`). Show its output to the client.
2. **Wait for a yes.** Run nothing with `--commit`, and no `app apply`, before the client says yes. A no or a change request returns to step 1. Deletes need an explicit go-ahead.
3. **Commit.** Run the same command with `--commit`. `app plan` takes no `--commit`: run `app apply` (`playbooks/deploy-service.md`).
4. **Show the result:** the applied state and the run or PR links.

One coherent operation gets one loop; unrelated requests get separate loops. Execute only the matched playbook's numbered steps; a new need means re-classify and start a new loop. Landing details: `playbooks/lifecycle.md`.

**Asking the client:** use `grilling` if available: one question at a time,
each with a recommended answer. Prefer exploring the repos over asking.

**Tool preference:** try `fs-forge-cli` first and read its output fully. Command forms and flags: `reference/fs-forge-cookbook.md` (index of the fs-forge references). Use raw `gh` (`reference/gh-cookbook.md`) only for what the CLI can't do.

## Common rules

Apply to every invocation, on top of whatever the matched playbook adds:

- **Read current state before editing** (`playbooks/edit-claim.md` Step 1).
- **Pre-check before planning** (`reference/fs-forge-preflight.md`). If the target exists, tell the client and suggest the right action instead (e.g. edit, not create).
- **Stop on first failure.** Report successes and failures; wait for instructions.
- **Flag plan-vs-result discrepancies.** Ask whether to investigate or roll back.
- **Dual-layer errors.** Lead with a client-friendly explanation, followed by technical detail.

## Step 1: Resolve the target platform

**Skill-target CLI version: `3.3.2`**

```bash
npx @firestartr/fs-forge-cli@{version} context --json
```

`{version}` is the version above. From the output: `org` → `{org}`;
`repos.claims` → `{claims_repo}`; `repos.stateGithub`, `repos.stateInfra`,
`repos.catalog` → the other repos.

On error (exit 1; stderr `{"error":{"code","message"}}`):
- `NO_CONFIG`, `NO_MATCH`, `AMBIGUOUS_MATCH`: run the setup flow in
  `reference/config-schema.md`.
- `NO_AUTH`: tell the client to run `gh auth login` or set `GITHUB_TOKEN`.

Touch no repository until `context` succeeds.

Emit one line confirming the resolved context, e.g.:
> `Using org: prefapp-demo (~/work/prefapp) | fs-forge: 3.3.2`

**Completion:** `{org}`, `{claims_repo}`, and `matchedPath` (possibly null). All playbooks and references use these values.

## Step 2: Classify the intent

Map the request to one or more playbooks in `playbooks/`. A mutating request
always loads `lifecycle` in addition to its authoring playbook, except
`deploy-service`'s Kubernetes path (guide-first by default; uses `app apply` when landing).

| The client wants to… | Load |
|---|---|
| create or duplicate a repo, including one like an existing repo | `create-claim` + `lifecycle` + proactive `feature-advisor` |
| create or duplicate a team, user, system, domain, secret, webhook, or TF workspace (tfwp, tfworkspace), including one like an existing entity | `create-claim` + `lifecycle` |
| team membership; repo owner, maintainers, platform owner, CODEOWNERS or collaborators; add/edit/remove/list a repo Feature; or any other existing field | `edit-claim` + `lifecycle` |
| delete a repo, team, user, or TF workspace | `lifecycle` |
| ask where a component can deploy, deploy or ship a service, or add a deployment environment/cluster/tenant to an app | `deploy-service`; for a deploy request only, after the client picks a platform, run `create-claim` + `lifecycle` first if the service repo has no claim. For Kubernetes services, do not offer `build_and_dispatch_docker_images` or `release_please` at create time; `deploy-service` adds them. |
| know if a repo/team is in sync, drifted, orphaned, or stale | `reconciliation` |
| watch check runs on a repo, or monitor plan-apply status | `reconciliation` |
| know who owns a service, what's in a system, or browse/search topology | `catalog` |
| want a capability in a repo without naming a specific feature | `feature-advisor` (+ `edit-claim` + `lifecycle` if accepted) |
| know a field, default, feature, or naming rule | `reference/reference.md` |
| know why something failed, or isn't behaving as expected | `troubleshooting` |
| check if a name is available before creating something | `reference/fs-forge-preflight.md` |

Pick the claim **kind** yourself from `npx @firestartr/fs-forge-cli@{version} kinds --json`;
the client never chooses one. For its capabilities, run
`npx @firestartr/fs-forge-cli@{version} kinds show <id> --json`.
Ask one clarifying question if the intent is ambiguous.

**Completion:** you know which playbook(s) this request needs.

## Step 3: Commit to steps, then execute

Read the chosen `playbooks/` or `reference/` files. If a todo-list tool is available, copy the playbooks' numbered steps before executing any. Follow them end to end; read their `reference/` pointers on demand.

**Completion:** the change is landed (`--commit` dispatched and reported)
or the question is answered, and the client has a plain-language summary.

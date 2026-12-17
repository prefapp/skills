# Prefapp Workflow Skills

The shared, harness-agnostic agent skills that define the development workflow
Prefapp developers (and our clients' developers) follow on any repository we
manage or collaborate on. The skills are extracted from a proven, repo-specific
workflow set and generalized so they work in any repo.

## Language

**Skill**:
A self-contained capability package — a directory with a `SKILL.md` (Agent
Skills standard) plus optional helper docs/scripts. The unit this repo ships.

**Workflow set**:
The 22 generalized skills in this repo that, together, describe the end-to-end
development workflow (plan → spec → implement → review).
_Avoid_: skill bundle, skill pack.

**Operational skill set**:
The opt-in Firestartr skills under `skills/firestartr/` (namespace
`prefapp-firestartr`) that drive a Prefapp-managed platform. Separate audience
(client developers) and charter from the workflow set. Installed with
`install.sh --fs` or `--all`, which install the latest release through
`npx skills add`.

**Playbook**:
A disclosed `.md` file loaded on demand by the single entry skill
`firestartr` (e.g. `lifecycle`, `create-claim`). Not a skill — no
description, no auto-fire — so the operational group costs one description of
context load.

**Step commitment**:
`firestartr`'s rule that once a playbook is matched and its plan
approved, only that playbook's own numbered steps get executed for the
operation cycle. A new need discovered mid-flow requires re-classification
and fresh client approval — never silent expansion. Mirrored into the
harness's todo tool when one is available, so the commitment is visible, not
just stated.
_Avoid_: scope lock, todo gating (same concept, pick one term).

**Claim**:
Firestartr's declarative desired-state unit (ComponentClaim = repo, GroupClaim =
team, UserClaim = user, TFWorkspaceClaim = TF workspace, …). Internal
vocabulary — the client never hears it; the entry skill translates intent to
the right claim kind.

**Fresh construction**:
Authoring a new claim from this request's identifiers and documented policy.
An existing claim may be read for likeness; it is not a source document to copy.
_Avoid_: claim cloning

**TF workspace**:
A Terraform workspace the client wants created, edited, or deleted. Same intent
as tfwp, tfworkspace, or terraform workspace. Internal kind TFWorkspaceClaim —
never say that name to the client.
_Avoid_: tfwp, tfworkspace, terraform workspace

**values**:
The input variables of a TF workspace's module, taken from that module's
`variables.tf` and the client's answers.
_Avoid_: values.json

**Feature**:
A named, versioned capability from the prefapp Features catalog (e.g.
`release_please`, `catalog_repo`, `build_and_dispatch_docker_images`) attached
to a ComponentClaim's `providers.github.features[]`. Each Feature owns a set of
files it provisions into the target repo — some reconciled on every apply,
others seeded once and left to the user thereafter. Distinct from a generic
"feature" (a product capability) — always resolve this term to the catalog
entry.
_Avoid_: capability, plugin (both suggest something more generic than this
catalog-bound unit).

**App**:
The deployable unit of a client's platform. It has one `.firestartr/apps/<app>.yaml`
entry, one state repo `app-<app>`, and one ArgoCD ApplicationSet.
_Avoid_: using "service" for the deployable unit.

**Service**:
The code repo (a component) that builds the images an App deploys. For now, an
App has exactly one Service.

**Platform**:
A place in a client's org where a component can deploy, of one type: a
Kubernetes cluster or a set of Terraform workspaces. Each Platform serves some
tenants and some envs.
_Avoid_: cluster (only one type of Platform), hosting.

**Deployment target**:
One (Platform, tenant, env) combination. Adding an env to an App adds a
Deployment target.

**Validation sweep**:
A whole-repo dispatch of `validate-claims.yaml` that renders every claim to
confirm the claims repo is structurally sound, including that every
cross-claim reference still resolves. Distinct from PR-verify, which only
renders the claims touched by one PR (except on a delete, which forces a full
render there too). A run halts at the first broken claim it finds, so green
means the whole repo is clean but red only guarantees at least one problem.
_Avoid_: sweep, validation run (ambiguous with fs-forge-cli's own per-file
`validate`).

**Broken reference**:
A claim field (`user:`/`group:`/`system:`/`domain:`/`component:`/
`ref:secretsclaim:`) that no longer resolves to an existing claim at render
time. Only ever caught by a render — PR-verify, `validate-claims.yaml`, or
`provision-claim.yaml` — never by fs-forge-cli's own `validate`, which is
schema-only and doesn't look at other claims.
_Avoid_: dangling reference, orphaned reference.

**Fix hand-off**:
`troubleshooting`'s practice of continuing straight into the playbook that
owns a diagnosed problem's remedy (`edit-claim`/`create-claim`)
the moment one is identified, rather than stopping at naming it — that
playbook's own plan-then-approve-then-land flow still gates every change.
Deleting a claim is never chosen this way: it's only ever suggested, and only
proceeds once the client explicitly asks for it.
_Avoid_: auto-fix, auto-remediate (both overclaim unattended action; approval
is still required).

**Workflow skill**:
A skill that is part of the generalized workflow set and is meant to apply to
any repository.
_Avoid_: generic skill.

**Repo-specific skill**:
A skill that only makes sense inside one repository (e.g. a renderer validator
tied to that repo's build). These stay behind in their home repo and are *not*
extracted here.

**Namespace dir**:
A single nested directory (`prefapp-workflow/`) under a harness's skills
location, used by older versions of `install.sh`. Superseded by flat per-skill
symlinks (see Install) because VS Code Copilot rejects namespaced skill
`name:` values; `install.sh` still detects and removes stale namespace links
left by those older versions.

**Harness**:
An agent runtime that discovers and runs skills — pi, OpenCode, Claude Code, or
VS Code Copilot.

**Upstream** (a.k.a. Matt's repo):
`github.com/mattpocock/skills`, the repository our workflow set was generalized
from. We track its changes to keep our skills sharp.
_Avoid_: source repo, origin.

**Sync run**:
A scheduled (Mon/Wed/Fri) GitHub Actions job that diffs Upstream since the
last-checked SHA, classifies the changes with `scope_changes.py`, and, if
anything relevant changed, opens/refreshes one **Sync issue** describing them.
It runs **no agent** and edits nothing — a pure notifier (`issues: write`).
Scope excludes Upstream's `in-progress/`, `deprecated/`, and `.out-of-scope/`;
`misc/` and `personal/` are suggestion-only.
_Avoid_: sync job, cron job.

**Last-checked SHA**:
The Upstream commit a fork has *actually incorporated*, stored in the fork so
each Sync run diffs exactly-once from there. Advanced **only by the human's edit
change, via the matt-sync skill** — never by the Action. A failed run or an
ignored issue changes nothing and self-heals on the next diff.

**Sync issue**:
The single GitHub issue a Sync run maintains, found by the `matt-sync` label: the
classifier's report of pending Upstream changes (edit-candidates → our skills,
import suggestions, ignored counts). At most one is open at a time — a run
refreshes it in place and auto-closes it when no actionable upstream changes are
pending. It proposes no edits and adds no files; the human acts on it by running
the matt-sync skill.
_Avoid_: sync PR.

**matt-sync skill**:
The human-run, **portable** skill at `.github/skills/matt-sync/` that carries
Upstream improvements into a fork's skills. It takes an *upstream location* and a
*target skill set* as inputs, so it can update any Matt-derived fork, mapping
upstream→target by semantic content. It edits existing skills only, never adds
new skill directories (net-new Upstream skills are suggestion-only), and
conditionally advances the fork's last-checked SHA. Not distributed by
`install.sh`.

**Governance banner**:
The one-line preamble at the top of each skill telling the agent to read the
target repo's `AGENTS.md` / `CLAUDE.md` first and obey it. Repo rules override
the skill.

## The workflow set

| Skill | Invocation | What it does |
|---|---|---|
| `setup-workflow` | explicit | One-time repo bootstrap: detect doc layout (single vs multi-context), scaffold `GLOSSARY`/`docs/adr`, wire routing. Run first on a fresh repo. |
| `grilling` | auto | Round-by-round interview to stress-test a plan before building. |
| `grill-with-docs` | explicit | `grilling` that also writes GLOSSARY/ADRs as it goes (runs `domain-modeling`). |
| `domain-modeling` | auto | Build/sharpen the glossary + ADRs. Single- and multi-context aware. |
| `codebase-design` | auto | Deep-module vocabulary (module / interface / depth / seam) + testability. |
| `to-spec` | explicit | Synthesize the conversation into a spec and publish it as a GitHub issue. |
| `to-tickets` | explicit | Break a spec/plan into independently-grabbable tracer-bullet tickets, each declaring its blocking edges, published as GitHub issues. |
| `triage` | explicit | Move issues through a state machine of triage roles; optionally include external PRs when the repo config enables PRs as a triage surface — categorise, verify, grill if needed, write agent-ready briefs, and record rejections in `.out-of-scope/`. |
| `implement` | explicit | Implement from spec/tickets at agreed seams. **Never commits.** |
| `implement-spec` | explicit | Implement an entire `/to-spec` + `/to-tickets` task graph on a single integration branch with parallel implementer sub-agents. |
| `tdd` | auto | Red-green-refactor, one test at a time. |
| `coding` | auto | Behaviour guide while writing code: surface assumptions, keep it simple, make surgical changes, verify against success criteria. |
| `zero-tech-debt` | auto | Rebuild a feature toward its intended shape, removing compatibility cruft and dead abstractions. Not for hotfixes. |
| `diagnosing-bugs` | auto | Disciplined feedback-loop debugging for hard bugs / perf regressions. |
| `review` | auto | Standards + Spec review, plus Debt when the change adds behaviour or reshapes a module, via parallel sub-agents. |
| `visual-pr` | auto | Create or update the PR for the current task with a concise, reviewer-oriented description (why, special notes, show-me-style change outline). |
| `improve-codebase-architecture` | explicit | Periodic deep-module rescue scan + report. |
| `wayfinder` | explicit | Chart a too-big-for-one-session effort as a shared map of decision tickets on the tracker; resolve them one at a time. |
| `research` | auto | Delegate reading/investigation against primary sources to a background agent; capture findings as a Markdown file. |
| `prototype` | auto | Build throwaway code (logic TUI or UI variants) to answer a design question, then delete or absorb it. |
| `handoff` | explicit | Compact the conversation into a handoff doc for another agent. |
| `wizard` | auto | Generate an interactive bash wizard that walks a human through manual steps (credentials, third-party dashboards, migrations) only they can perform. |
| `writing-for-agents` | auto | Reference for writing any document an agent consumes — skills, `AGENTS.md`/`CLAUDE.md` — predictably. |

## Typical flow

```
setup-workflow            (once per repo)
        │
   grilling / grill-with-docs        ← align on the plan
        │
     to-spec                         ← spec published as a GitHub issue
        │
    to-tickets                      ← spec split into tracer-bullet tickets
        │
    implement                        ← uses tdd + coding + codebase-design at seams
        │
     review                          ← Standards + Spec + Debt
```

Cross-cutting, pull in anytime: `domain-modeling`, `diagnosing-bugs`,
`improve-codebase-architecture`, `zero-tech-debt`, `handoff`, `research`,
`prototype`, `wizard`, `writing-for-agents`. For an
effort too big to hold in one session, start with `wayfinder`. To move incoming
issues/PRs through a triage state machine, use `triage`.

## Install

Skills are **symlinked** (not copied) so `git pull` updates everyone instantly.
`install.sh` links each workflow skill flat, one symlink per skill, directly into
every harness's skills location — no namespace-dir wrapper:

- pi, OpenCode, VS Code Copilot: `~/.agents/skills/<skill> → <repo>/skills/workflow/<skill>`
- Claude Code: same flat layout under `~/.claude/skills/`

The **operational skill set** is opt-in: `./install.sh --fs` installs the
latest `firestartr` release, and `./install.sh --fs-local` installs
from the local checkout. Both install the deprecated `firestartr-operation`
alias alongside it. Without a clone, `npx skills add prefapp/skills --skill
firestartr` always tracks `main` HEAD (see ADR-0006). None of these
is a symlink to a local clone — re-run `--fs` to move to the newest release. To
pin without a clone, point the install at a tag's tree: the full semver tag
pins exactly; a rolling `firestartr-vN`
major tag is also available from the `release_please` Feature (once enabled
on the `prefapp/skills` claim) and tracks new releases within that major
without tracking `main`:

```sh
npx skills add https://github.com/prefapp/skills/tree/firestartr-v1/skills/firestartr/firestartr
npx skills add https://github.com/prefapp/skills/tree/firestartr-vX.Y.Z/skills/firestartr/firestartr
```

Use `--workflow` for the workflow set or `--all` for both; no arguments shows
help.

## Decisions

See [`docs/adr/`](docs/adr/) for the why behind: source-of-truth, GitHub-only
tracker, governance banner, single/multi-context support, the install model, the
two-category model (workflow set + opt-in operational set, ADR-0006),
schema-drift detection over auto-sync (ADR-0007), tracking Upstream via a
notifier Action + human-run generic sync skill (ADR-0008), scoping
`preflight`'s collision-handling gaps deliberately (ADR-0009),
troubleshooting's move from diagnose-only to a scoped, staged fix hand-off
(ADR-0010), and creating claims fresh rather than cloning (ADR-0012).

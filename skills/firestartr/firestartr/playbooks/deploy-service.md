# Deploy service playbook

Answer where a component can deploy, then wire it to the chosen platform: a `kubernetes` platform through an App, or a `tfworkspaces` platform through a Terraform workspace and a deploy Feature.

## Step P: Offer the org's platforms

Read the org's platforms before suggesting any hosting outside the org:

```bash
gh api repos/{org}/.firestartr/contents/platforms --jq '.[].name'
gh api -H 'Accept: application/vnd.github.raw' repos/{org}/.firestartr/contents/platforms/{file}
```

Each file gives `type`, `tenants`, `envs`, and for `tfworkspaces` the `allowedClaims` (`resourceTypes`, `providers`, `backend`). Read the component's claim (`owner`, `system`) and its system's claim (`domain`). If it has no claim yet, ask the client for its owner team and system instead of creating one.

A platform fits when its `tenants` include the component's tenant: the tenant its owner team or system domain names (`group:team-marketing`, `domain:marketing` → `marketing`). Ask when no tenant matches clearly. Rank first the fitting platforms already hosting components of the same `system` (TFWorkspaceClaims under `{claims_repo}` `claims/tfworkspaces/<platform>/`, targets in `{org}/.firestartr/apps/*.yaml`).

Offer every fitting platform of every `type`, with its envs, and recommend one. Suggest external hosting only when no platform fits; bootstrapping a new platform is out of scope.

**Completion:** the client picked a platform and env. If the client only asked where it can deploy, stop here after the ranked list. `kubernetes` → [Kubernetes path](#kubernetes-path); `tfworkspaces` → [Terraform workspaces path](#terraform-workspaces-path).

## Kubernetes path

Wire a Service repo into an App across `{claims_repo}`, `{org}/.firestartr`, `app-<app>`, and the Service repo, or add a Deployment target to an existing App.

**Guide-first and PR-only.** Default to read-only: discover, plan, and walk the client through the ordered steps. Run `app apply` only when the client asks you to land the changes. Every repo is PR-only; commit only on branches and open PRs (`lifecycle.md` Governance). Skip `preflight`; `app plan` runs all checks.

### Scope guards

Confirm from the request and Step K1 discovery before planning. Stop and state why if any fails:

- **Existing shared Helm chart.** Authoring a new chart is out of scope.
- **Single-service App** with a platform-managed Service repo in `{claims_repo}`. If the Service repo does not exist yet, run `create-claim` + `lifecycle` first, then return here. Importing an unmanaged repo or wiring a multi-service App is out of scope.
- **The App's ArgoCD resources exist.** The platform team creates the `ApplicationSet` and `AppProject` named `app-<app>` under `state-argocd/apps/<app>/` on the default branch of `{org}/state-argocd`. Creating them is out of scope; the CLI and this playbook never write them.

### Step K1: Discover App inputs

Treat the named service repo as `<service>`. Propose `<app> = <service>` and confirm in one line unless the client already named both.

```bash
npx @firestartr/fs-forge-cli@{version} app discover --app <app> --service <service> --json
npx @firestartr/fs-forge-cli@{version} schema show AppInputs
```

Read candidates and proposals from `discover`: registry aliases, Service `owner` and `system` (including any cross-service disagreement), `release_type`, and proposed `track` per env.

**Completion:** `<app>` and `<service>` confirmed and `discover`'s candidates read.

### Step K2: Resolve inputs with the client

Ask one question at a time with a recommended answer (`../SKILL.md`). Skip anything `discover` resolved unambiguously; the CLI derives `state_repo` and namespaces.

1. **Deployment targets (`targets[]`: `platform`, `tenant`, `env`).** Use Step P's platform and env; auto-pick a singular `tenant`.
2. **Helm chart (`chart.name`, `chart.version`).** Always ask; there is no safe default. Recommend a chart only if it is reachable through the chosen registry alias and fits the target platform; otherwise ask without a recommendation.
3. **Registry alias (`chart.registry`).** Auto-pick if one alias exists or one has `default: true`. Otherwise ask which existing alias in `docker_registries/` to use; this flow never renders new registries.
4. **Track and flavor (`targets[].track`, `targets[].flavor`).** Propose `discover`'s `track` (`snapshots`, `pre-releases`, or `releases`) for each env and confirm. Ask `flavor` only if non-default.
5. **Release type (`service.release_type`).** Skip if `discover` read it from `release-please-config.json`; otherwise confirm `discover`'s language proposal.
6. **Conditional overrides.** Ask to pick `owner` or `system` only when `discover` reports disagreement across the App's Services. Pass `service.service_names` only when the client overrides `[<service>]`.

**Completion:** every question above answered or skipped; `AppInputs` is fully resolved.

### Step K3: Write temp inputs and run `app plan`

Write the resolved YAML matching `AppInputs` to a `mktemp` file outside every repo; never commit it. Run:

```bash
npx @firestartr/fs-forge-cli@{version} app plan --inputs {inputs-file} [--out {render-dir}]
```

Pass `--out {render-dir}` (a `mktemp -d` path) when guiding the client manually so the rendered files are ready to copy. If the org-plan check fails with 403 and the client knows their GitHub org plan, pass `--org-plan free` or `--org-plan paid`, and keep passing it on every later `app plan` and `app apply` run (it is not saved in `{inputs-file}`).

Show the client:

- **Ordered steps.** Plan step 1 lands `{claims_repo}` with one PR per claim: `app-<app>`, then Service. The Service PR edits the Service claim to add the `build_and_dispatch_docker_images` and `release_please` Features; tell the client before running `app apply`. Plan step 2 opens `{org}/.firestartr` and `app-<app>` in parallel after plan step 1 provisions; merge `{org}/.firestartr` first so `app-<app>` validation reads `apps/<app>.yaml`. Plan step 3 opens the Service repo `.github/make_dispatches.yaml` PR after all plan step 2 PRs merge.
- **Conflicts and failed checks.** Format existing-file conflicts (never overwritten) and failed checks as a plain-language client checklist. For a `build-images` failure, `.github/build_images.yaml` belongs to the Service owner. If the file is missing, propose the smallest file holding the flavor keys the check names, each pointing at the repo's Dockerfile; otherwise propose the smallest patch that fixes what the check names, keeping the existing config. Open the Service-repo PR only after the client confirms. For an `argocd-app` failure, stop and hand off to the platform team using the checklist text the CLI prints: "Ask the platform team to create the `ApplicationSet` and `AppProject` `app-<app>` in `<org>/state-argocd`."
- **Developer opt-ins** that `plan` notes (`values.yaml` / `global.yaml` / `<service>.yaml`, `AUTO_MERGE`, `extra_artifacts/`, `set: global.chart_version`).

Act on the exit code:

- **Exit 0.** Plan is ready; proceed to Step K4.
- **Exit 1.** Stopping conflict or failed check; stop here and hand the checklist to the client. Treat files already written to `{render-dir}` as a draft; hand them over only after `app plan` exits 0.
- **Exit 2.** Bad inputs or resolve error; fix `{inputs-file}` or discovery/auth errors and re-run `app plan`.

**Completion:** `app plan` exits 0 (exit-code list above).

### Step K4: Walk the steps (default) or run `app apply` (on request)

Ask whether the client wants to walk the steps themselves (recommended default) or have you open the PRs with `app apply`.

#### Path A: Guide the client (default)

For each plan step, in `plan`'s order:

1. Give the repo, branch, rendered file paths under `{render-dir}`, PR to open, and merge or wait condition before the next plan step (in plan step 2, merge `{org}/.firestartr` before `app-<app>`).
2. After the client finishes a plan step, re-run `npx @firestartr/fs-forge-cli@{version} app plan --inputs {inputs-file}` to confirm the repo matches and checks clear before moving on.

#### Path B: Land via `app apply` (only on explicit request)

Run:

```bash
npx @firestartr/fs-forge-cli@{version} app apply --inputs {inputs-file} \
  --create-issue --issue-title "{goal}" --issue-body "{what the client asked for}"
```

Issue-text rules and reusing an issue (`--issue {N}`): `../reference/fs-forge-mutation-shared.md`. Add `--no-wait`, `--timeout <seconds>`, or `--org-plan free|paid` only when needed or requested.

`app apply` lands plan step 1 claims through the provision workflow, then opens the plan step 2 and plan step 3 PRs without merging them. Tell the client to merge the opened PRs in order: `{org}/.firestartr` first, then `app-<app>`, then the Service repo PR.

Act on the exit code:

- **Exit 0.** Done; proceed to Step K5.
- **Exit 1.** Failed or not ready; stop and report completed PRs, pending PRs, and failed checks (`troubleshooting.md`). If plan step 1 failed during provisioning after the claim landed on `main`, fix the cause and confirm provisioning succeeded before re-running, because a rerun trusts the claim files on `main` and skips plan step 1.
- **Exit 2.** Setup error (bad inputs, auth, or resolve error); stop and report it.
- **Exit 3.** Pending (timeout or `--no-wait`). If plan step 1 is pending, its claim PRs belong to the provision workflow: confirm provisioning succeeded before re-running, as for exit 1. Otherwise report the open plan step 2–3 PRs and merge order for the client. Then re-run `app apply --inputs {inputs-file} --issue {N}`.

**Completion:** Path A: a re-run `app plan` exits 0 with every plan step satisfied (nothing to change). Path B: `app apply` exits 0 (exit-code list above).

### Step K5: Report

Summarize in client terms: App, Service, Deployment targets and tracks wired, PRs landed or verified, and remaining client checklist items (such as populating `values.yaml` or triggering the initial state-repo deployment render). Delete `{inputs-file}`, and delete `{render-dir}` once the client no longer needs it.

**Completion:** summary delivered and `{inputs-file}` deleted.

## Terraform workspaces path

Load `create-claim`, `edit-claim` and `lifecycle`; each change runs the SKILL.md change loop.

### Step T1: Create the infra workspace

Create a TFWorkspaceClaim (`create-claim`) on the platform:

- `context.providers` and `context.backend` from the platform's `allowedClaims` entry; `type` one of its `resourceTypes`.
- `--path claims/tfworkspaces/<platform>/<name>.yaml`; same `owner` and `system` as the component.
- A module that delivers what the component needs (`../reference/reference.md` "Terraform modules"); for example a static site → `aws-cloudfront-delivery`.

**Completion:** the TFWorkspaceClaim PR merged and hydrated to `state-infra`.

### Step T2: Wait for the apply

Merge the workspace's `state-infra` PR (`../reference/fs-forge-hydrate.md`) and wait for its apply. Read the `Outputs:` block of the PR's "Apply Succeeded" comment (`../reference/diagnostics.md` "Apply / destroy").

**Completion:** apply succeeded and you hold its outputs.

### Step T3: Install the deploy Feature

Pick the Feature that deploys to what the module created (`feature-advisor`; CloudFront + S3 → `cloudfront_s3_build_and_deploy`). Add it to the component (`edit-claim`), filling its `args.*` from Step T2's outputs and Step P's tenant and env.

**Completion:** the deploy Feature PR merged on `{claims_repo}` and hydrated.

### Step T4: Report

Summarize in client terms: platform, env, infra workspace, Feature installed, and how a deploy is triggered.

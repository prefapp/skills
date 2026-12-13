# Prefapp Skills

Harness-agnostic agent skills maintained by Prefapp. This repo ships two sets:

- **Workflow set** — [`skills/workflow/`](skills/workflow/README.md)
  The end-to-end development workflow Prefapp developers (and clients'
  developers) follow on any repository: plan → spec → implement → review.
- **Firestartr operational skill set** —
  [`skills/firestartr/firestartr/`](skills/firestartr/firestartr/README.md)
  A client-facing skill for operating a Prefapp-managed Firestartr platform
  in plain language.

## Install

```sh
git clone https://github.com/prefapp/skills.git ~/work/prefapp/skills
cd ~/work/prefapp/skills

./install.sh --workflow   # workflow set: symlinked; git pull updates
./install.sh --fs         # firestartr (and the deprecated firestartr-operation alias): latest release, via npx skills add
./install.sh --fs-local   # firestartr: from this checkout, development only
./install.sh --all        # workflow set and the latest firestartr release
```

`--fs-local` is meant for development only: it installs whatever the checkout
holds, including unreleased work. For regular use, install with `--fs`.

Run `./install.sh` with no arguments for all options. Install details,
per-harness layout, updating, and version pinning: see each set's README.

## Tests

```sh
./tests/test_install.sh
node tests/markdown-links.mjs     # relative pointers in skills/ resolve
./tests/test_markdown_links.sh
```

## Attribution

Parts of the workflow skill set are adapted from
[`mattpocock/skills`](https://github.com/mattpocock/skills) and other
MIT-licensed skill sets. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)
for each source and its license notice.

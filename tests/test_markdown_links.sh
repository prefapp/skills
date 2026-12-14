#!/usr/bin/env bash
# Exercise the pointer check against a disposable skill tree.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
SKILL="$TMP/skills/group/demo"
mkdir -p "$SKILL/reference" "$SKILL/playbooks"
touch "$SKILL/playbooks/troubleshooting.md" "$SKILL/reference/shared.md"
cat > "$SKILL/SKILL.md" <<'EOF'
See [shared](reference/shared.md) and `playbooks/troubleshooting.md#section`.
Write the user's `CODING_STANDARDS.md` and `GLOSSARY-MAP.md`.
A pattern `^[a-z]([a-z0-9]*)?$` is no link.
```
[fenced](missing.md) `fenced-missing.md`
```
````
```
[nested](missing-nested.md) `nested-missing.md`
```
````
EOF
cat > "$SKILL/reference/shared.md" <<'EOF'
Fine: `../playbooks/troubleshooting.md` and [up](../SKILL.md).
Broken: `troubleshooting.md#section` and `lifecycle.md`.
Broken link: [gone](../playbooks/gone.md).
Titled link: [gone](../playbooks/gone-titled.md "Details").
EOF
touch "$SKILL/playbooks/lifecycle.md"

if output="$(node "$ROOT/tests/markdown-links.mjs" "$TMP" 2>&1)"; then
  echo "expected the check to fail"; echo "$output"; exit 1
fi
expected="skills/group/demo/reference/shared.md:2: troubleshooting.md does not resolve from this file
skills/group/demo/reference/shared.md:2: lifecycle.md does not resolve from this file
skills/group/demo/reference/shared.md:3: ../playbooks/gone.md does not resolve from this file
skills/group/demo/reference/shared.md:4: ../playbooks/gone-titled.md does not resolve from this file"
if [ "$output" != "$expected" ]; then
  echo "unexpected output:"; echo "$output"; exit 1
fi
echo "markdown-links check behaves as expected."

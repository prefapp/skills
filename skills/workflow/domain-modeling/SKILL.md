---
name: domain-modeling
description: Build and sharpen a project's domain model. Use when discussing codebase terminology, writing or editing a GLOSSARY.md or CODING_STANDARDS.md, or recording or editing an ADR, or when another skill needs to maintain the domain model.
---

> **Before acting:** read any root `AGENTS.md` / `CLAUDE.md` and obey it: repo rules override this skill.

# Domain Modeling

Actively build and sharpen the project's domain model as you design. This is the *active* discipline: challenging terms, inventing edge-case scenarios, and writing the glossary and decisions down the moment they crystallise. (Merely *reading* `GLOSSARY.md` for vocabulary is not this skill: that's a one-line habit any skill can do. This skill is for when you're changing the model, not just consuming it.)

## File structure

Most repos have a single [bounded context](https://martinfowler.com/bliki/BoundedContext.html), in the DDD sense:

```
/
├── GLOSSARY.md
├── CODING_STANDARDS.md
├── docs/
│   └── adr/
│       ├── 0001-some-decision.md
│       └── 0002-another-decision.md
└── packages/  (or src/)
```

If a `GLOSSARY-MAP.md` exists at the root, the repo has multiple contexts (a monorepo where each package has its own bounded context). The map points to where each one lives:

```
/
├── GLOSSARY-MAP.md
├── docs/
│   └── adr/                          ← system-wide decisions
└── packages/
    ├── <package-a>/
    │   ├── GLOSSARY.md
    │   └── docs/adr/                 ← package-specific decisions
    └── <package-b>/
        ├── GLOSSARY.md
        └── docs/adr/
```

Create files lazily: only when you have something to write. If no `GLOSSARY.md` exists, create one when the first term is resolved. If no `docs/adr/` exists, create it when the first ADR is needed. If no `CODING_STANDARDS.md` exists, create it when the first rule is resolved.

## During the session

### Challenge against the glossary

When the user uses a term that conflicts with the existing language in `GLOSSARY.md`, call it out immediately. "Your glossary defines 'cancellation' as X, but you seem to mean Y. Which is it?"

### Sharpen fuzzy language

When the user uses vague or overloaded terms, propose a precise canonical term. "You're saying 'account': do you mean the Customer or the User? Those are different things."

### Discuss concrete scenarios

When domain relationships are being discussed, stress-test them with specific scenarios. Invent scenarios that probe edge cases and force the user to be precise about the boundaries between concepts.

### Cross-reference with code

When the user states how something works, check whether the code agrees. If you find a contradiction, surface it: "Your code cancels entire Orders, but you just said partial cancellation is possible. Which is right?"

### Ask before writing

Before you add a term to `GLOSSARY.md`, write an ADR, or add a rule to `CODING_STANDARDS.md`, show the user the exact entry and write it only after they approve. Ask as each one is resolved; don't batch them up.

### Update GLOSSARY.md

When the user approves a term, add it to `GLOSSARY.md`. Use the format in [GLOSSARY-FORMAT.md](./GLOSSARY-FORMAT.md).

`GLOSSARY.md` should be totally devoid of implementation details. Do not treat `GLOSSARY.md` as a spec, a scratch pad, or a repository for implementation decisions. It is a glossary and nothing else.

### Offer ADRs sparingly

Only offer to create an ADR when all three are true:

1. **Hard to reverse**: the cost of changing your mind later is meaningful
2. **Surprising without context**: a future reader will wonder "why did they do it this way?"
3. **The result of a real trade-off**: there were genuine alternatives and you picked one for specific reasons

If any of the three is missing, skip the ADR. Use the format in [ADR-FORMAT.md](./ADR-FORMAT.md).

### Update CODING_STANDARDS.md

When the user approves a rule a reviewer can check in a diff, such as "every handler validates its input at the boundary", add it to `CODING_STANDARDS.md` as one imperative line under the area it governs. Write the rule, not the incident that produced it.

To route a fact, ask in order:

1. Is it the name of a domain concept? `GLOSSARY.md`.
2. Does it pass the three ADR tests? An ADR.
3. Can a reviewer check it by reading a diff? `CODING_STANDARDS.md`.

A fact that passes none of these does not belong in the domain model.

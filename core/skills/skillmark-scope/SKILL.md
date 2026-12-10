---
name: skillmark-scope
description: Turn a requirements brief into a defined scope with acceptance criteria and constraints. Use when the problem is understood but the boundaries of work are unclear. Produces a scope document with explicit inclusions, exclusions, and testable acceptance criteria. Do not use for tasks that are already fully scoped.
---

# Scope

Define the boundaries of work before planning implementation.

## Activation

Use this skill when:
- You have a requirements brief (from `skillmark-discover` or directly from the user) and need to define what is and is not in scope
- A request is too large to start — you need to break it into a bounded piece
- Stakeholders need to agree on what "done" means before work begins

Do not use this skill when:
- The task is already small and fully specified — proceed directly to implementation
- You are debugging a specific, well-understood issue

## Inputs and Context

**Required:**
- A requirements brief or clear problem statement
- At least a rough sense of the change's size (small, medium, large)

**Optional:**
- Technical constraints or architectural decisions already made
- Dependencies on other teams, libraries, or services
- Existing tests or documentation that define current behavior

**Missing information to clarify:**
- What is explicitly out of scope? (this is often harder than defining scope)
- Are there time, resource, or compatibility constraints that limit what can be done?

## Execution Process

1. **Review the requirements brief.** Confirm the problem is understood before defining scope.
2. **Define inclusions** — list each capability, feature, or behavior that is in scope. Each item should be independently testable.
3. **Define exclusions** — list what is explicitly out of scope. This prevents scope creep and sets expectations.
4. **Define acceptance criteria** — for each inclusion, write a testable condition that proves it works:
   - "When [input], then [observable result]"
   - "Given [precondition], when [action], then [expected outcome]"
5. **List constraints** — performance targets, compatibility requirements, security requirements, dependency limits.
6. **Identify dependencies** — what external systems, libraries, or decisions must be in place before this work can proceed?
7. **Estimate rough size** — classify as small (one focused change), medium (multiple files, a few features), or large (multiple subsystems).

## Quality Guardrails

- **Every inclusion must have at least one acceptance criterion.** If you cannot define how to test it, it is not yet a well-defined scope item.
- **Be explicit about exclusions.** Ambiguity about what is NOT included causes scope creep.
- **Do not pad scope with nice-to-haves.** Keep scope minimal and focused on the core problem.
- **Distinguish between constraints and exclusions.** A constraint limits how you build; an exclusion removes a feature entirely.
- **Avoid fabricated constraints.** Only list constraints you have evidence for or that the user explicitly states.

## Verification

Before moving to the next stage (plan or execute):

- Each scoped item has at least one testable acceptance criterion
- Exclusions are documented
- Constraints are listed and realistic
- The total scope is classified by size
- No scoped item is too vague to implement

**Failure condition:** If any inclusion lacks a testable acceptance criterion, the scope is not yet well-defined. Revisit that item — either clarify it or move it to exclusions.

## Completion Report

- **In scope** (numbered, each with acceptance criteria)
- **Out of scope** (numbered or "none")
- **Constraints**
- **Dependencies**
- **Size estimate**
- **Recommended next stage**: plan, execute, or re-scope

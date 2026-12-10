---
name: skillmark-execute
description: Implement a planned task with small, focused changes. Use when you have a design or plan and need to write code. Implements one task at a time, inspects existing code before modifying it, and preserves existing functionality. Do not use for tasks that have not been scoped or designed.
---

# Execute

Implement a planned task through small, focused changes.

## Activation

Use this skill when:
- You have an implementation plan and need to write the code
- You are working through a task breakdown, one step at a time
- You need to implement a well-scoped change with known acceptance criteria

Do not use this skill when:
- The task is not yet scoped or designed — go back to scope or design first
- You are debugging a specific issue — use `skillmark-debug`

## Inputs and Context

**Required:**
- A specific task to implement, with acceptance criteria
- The relevant portion of the codebase

**Optional:**
- A design document or task breakdown
- Existing tests that define current behavior
- Known constraints or requirements

**Missing information to clarify:**
- Are there existing tests that define the expected behavior?
- Are there specific files or modules the change must touch?

## Execution Process

1. **Read the target files before editing.** Understand the existing implementation — what it does, how it is structured, and what depends on it. Never modify code you have not read.
2. **Identify the minimal change.** What is the smallest set of modifications that satisfies the acceptance criteria? Implement exactly that.
3. **Write the implementation.** Follow the existing code style, naming conventions, and patterns. Do not introduce new patterns for a small change.
4. **Preserve existing functionality.** Every change should be additive or a targeted modification. Do not refactor unrelated code, change public interfaces, or remove features that are not part of this task.
5. **Add or update tests** if the change introduces new behavior or modifies existing behavior. Tests should verify the acceptance criteria.
6. **Run the relevant tests.** Confirm the change works and does not break existing behavior.
7. **Report what was changed** — files affected, what changed, and test results.

## Quality Guardrails

- **Make the smallest change that works.** Do not add features beyond what the task requires.
- **Never modify code you have not read.** If you cannot understand the existing code, research it or ask before proceeding.
- **Preserve existing behavior.** If your change breaks an existing test, either fix the test (if the behavior change is intentional) or adjust your implementation.
- **Do not introduce new dependencies** for a task that can be solved with existing ones.
- **Do not fabricate test results.** If you cannot run the tests, say so explicitly.
- **Do not modify credentials, secrets, or configuration** unless the task explicitly requires it and the user has approved the change.
- **Distinguish verified results from assumptions.** "I ran the tests and they passed" is verified. "This should work" is an assumption.
- **Avoid destructive actions.** Do not delete files, drop databases, or force-push without explicit user approval.

## Verification

After implementing:

- The acceptance criteria for the task are met
- Existing tests still pass (or the failures are explained and intentional)
- No unrelated code was modified
- The change is minimal and focused

**Failure condition:** If existing tests break and the breakage is not intentional, the implementation is incomplete. Fix the breakage or reconsider the approach.

## Completion Report

- **Files changed** (and what changed in each)
- **Tests added or modified**
- **Test results** (verified — actually ran, or not run)
- **Acceptance criteria status** (met / partially met / not met)
- **Remaining issues** (if any)

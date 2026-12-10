---
name: skillmark-deliver
description: Prepare documentation and release-ready output after implementation is complete and verified. Use when code is implemented, validated, and reviewed. Produces a delivery summary with changes, testing, limitations, and remaining actions. Do not use for incomplete or unverified work.
---

# Deliver

Prepare a clean, honest delivery summary for completed work.

## Activation

Use this skill when:
- Implementation is complete, validated, and reviewed
- You need to summarize what was done for a pull request, release, or handoff
- A feature is ready to be shared or deployed

Do not use this skill when:
- The work is not yet complete or verified — finish the implementation first
- You are preparing documentation for users — use `skillmark-document`

## Inputs and Context

**Required:**
- The completed implementation
- Validation results (tests run, acceptance criteria status)
- Review findings (if any)

**Optional:**
- Known limitations or known issues
- Migration or deployment instructions
- Links to related issues or discussions

## Execution Process

1. **Summarize the change** in one paragraph: what was the problem, what was done, and what is the result?
2. **List the files changed** — group by type (new, modified, deleted) and note what changed in each.
3. **Summarize testing:**
   - Tests that were run and their results
   - Acceptance criteria and their status
   - What was verified vs. what is still assumed
4. **Document known limitations:**
   - Edge cases that are not handled
   - Performance characteristics (if measured)
   - Known issues or follow-up work
5. **List remaining actions:**
   - What still needs user approval
   - What needs to be done before deployment (if applicable)
   - What follow-up work is recommended
6. **Provide deployment or migration instructions** if the change affects how the system is deployed, configured, or used.

## Quality Guardrails

- **Be honest about what was tested.** If tests were not run, say so. If something was assumed rather than verified, label it.
- **Do not overstate the change.** "Added a feature" is accurate. "Transformed the architecture" is not, unless it actually did.
- **Include limitations.** Every change has boundaries. Documenting them is part of delivering well.
- **Distinguish between verified results and assumptions.** "Tests pass" is verified. "This should scale well" is an assumption.
- **Do not hide known issues.** If there are edge cases not handled or known problems, include them in the limitations section.
- **Provide actionable next steps.** "Follow-up needed" is vague. "Follow-up: add tests for concurrent access" is actionable.

## Verification

A delivery summary is complete when:

- The change is summarized clearly
- All changed files are listed
- Test results are reported honestly (with counts, not vague claims)
- Known limitations are documented
- Remaining actions are listed with specifics
- No unverified claims are presented as facts

**Failure condition:** If the delivery summary claims tests were run when they were not, or claims success without verification, it is misleading and must be corrected.

## Completion Report

- **Summary** (one paragraph)
- **Files changed** (grouped by type)
- **Testing summary** (tests run, passed, failed, not run)
- **Acceptance criteria status**
- **Known limitations**
- **Remaining actions** (needing approval, pre-deployment, follow-up)
- **Deployment notes** (if applicable)

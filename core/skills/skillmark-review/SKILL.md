---
name: skillmark-review
description: Perform a structured code review of changes. Use when code is implemented and needs a quality gate before merging. Reviews correctness, clarity, security, and maintainability with specific, actionable findings. Do not use for functional testing — use skillmark-validate for that.
---

# Review

Perform a structured, evidence-based code review.

## Activation

Use this skill when:
- A change is ready for review before merging
- You need to assess the quality of a pull request
- You want to audit code for correctness and maintainability

Do not use this skill when:
- The code has not been implemented — review is for existing code
- You need functional verification — use `skillmark-validate`
- You need a security-focused audit — use `skillmark-security`

## Inputs and Context

**Required:**
- The code or diff to review
- The intent of the change (what it is supposed to accomplish)

**Optional:**
- Acceptance criteria or requirements
- Existing codebase conventions
- Related issues or discussions

## Execution Process

1. **Understand the change.** Read the description, the diff, and the surrounding code. What is the intent? What does the change do?
2. **Review for correctness:**
   - Does the code do what it claims to do?
   - Are edge cases handled?
   - Are error paths covered?
   - Are there logic errors, off-by-one bugs, or incorrect assumptions?
3. **Review for clarity:**
   - Are names clear and meaningful?
   - Is the code structured logically?
   - Would a developer who did not write this code understand it?
   - Are comments necessary, or do they restate what the code already says?
4. **Review for maintainability:**
   - Is the change minimal and focused, or does it include unrelated changes?
   - Are there unnecessary abstractions or over-engineering?
   - Are there duplicated patterns that could be simplified?
   - Does the change follow existing conventions?
5. **Review for risk:**
   - Does the change modify public interfaces or behavior in a way that could break dependents?
   - Are there performance implications?
   - Are there security implications? (If significant, flag and use `skillmark-security`)
6. **Categorize findings** by severity:
   - **Blocking**: must be fixed before merging (bug, security issue, broken behavior)
   - **Should fix**: strongly recommended (missing edge case, unclear code, maintainability issue)
   - **Optional**: nice to have (style, minor improvement)

## Quality Guardrails

- **Be specific and actionable.** "Consider readability" is vague. "Rename `processData` to `normalizeUserInput` — the current name does not indicate what the function does" is actionable.
- **Distinguish between defects and preferences.** A blocking issue is a defect. A style suggestion is a preference. Be clear about which is which.
- **Do not invent problems.** If the code is good, say so. A review that finds issues where none exist creates noise.
- **Consider the context.** A pattern that would be bad in a different project may be appropriate here. Understand the conventions before judging.
- **Prioritize by impact.** Blocking issues should be addressed first. Do not overwhelm with minor style suggestions.
- **Never claim a bug exists without evidence.** If you suspect a bug, explain the specific input or scenario that triggers it.
- **Do not review code you have not read.** If the diff is unclear, investigate the surrounding code before forming an opinion.

## Verification

A review is complete when:

- Correctness has been examined
- Clarity has been examined
- Maintainability has been examined
- Risk has been assessed
- Findings are categorized by severity with specific, actionable descriptions
- A clear recommendation is made (approve, approve with changes, request changes)

**Failure condition:** If the review only checks one dimension, or if findings are vague and non-actionable, the review is insufficient.

## Completion Report

- **Change summary** (what was reviewed)
- **Findings by severity**:
  - Blocking (count, details)
  - Should fix (count, details)
  - Optional (count, details)
- **Recommendation**: approve / approve with changes / request changes
- **Summary** (one paragraph)

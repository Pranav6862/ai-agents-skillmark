---
name: skillmark-inspect
description: Review code for correctness, security, and maintainability after implementation. Use when code is functionally working and needs a quality review. Examines correctness, potential bugs, security issues, readability, and maintainability. Do not use for functional testing — use skillmark-validate for that.
---

# Inspect

Review implemented code for correctness, security, and maintainability.

## Activation

Use this skill when:
- Code is functionally working (validated) and needs a quality review
- You want to check for bugs, security issues, or maintainability problems
- A pull request needs review before merging
- You are auditing existing code for quality issues

Do not use this skill when:
- The code has not been implemented yet
- You need functional verification — use `skillmark-validate`
- You need a performance analysis — use `skillmark-performance`

## Inputs and Context

**Required:**
- The code to review
- A sense of what the code is supposed to do (acceptance criteria or requirements)

**Optional:**
- The diff or change set (if reviewing a specific change)
- Existing code style guidelines
- Known security requirements or compliance constraints

## Execution Process

1. **Understand the intent.** What is this code supposed to do? Read the surrounding context, comments, and related code before judging.
2. **Check correctness:**
   - Does the code handle edge cases (null, empty, boundary values)?
   - Are error paths handled — exceptions, failures, unexpected inputs?
   - Are there off-by-one errors, incorrect comparisons, or logic errors?
   - Does the code do what it claims to do?
3. **Check security:**
   - Are user inputs validated or sanitized?
   - Are credentials, secrets, or sensitive data exposed?
   - Are there injection risks (SQL, command, XSS)?
   - Are permissions checked where needed?
4. **Check maintainability:**
   - Is the code readable and well-structured?
   - Are names clear and consistent with the codebase?
   - Is complexity justified by the task?
   - Are there dead code, duplicated logic, or unnecessary abstractions?
5. **Check for over-engineering:**
   - Are there dependencies that could be removed?
   - Are there abstractions that add complexity without value?
   - Is the implementation simpler than the problem requires?
6. **Categorize findings** by severity:
   - **Critical**: security vulnerability, data loss risk, or incorrect behavior
   - **Major**: bug, missing edge case, or significant maintainability issue
   - **Minor**: style, naming, or minor improvement
   - **Suggestion**: optional improvement, not a defect

## Quality Guardrails

- **Be specific.** "This could be improved" is not useful. "The variable `x` is reassigned in the loop and its initial value is never used — remove it" is useful.
- **Distinguish between defects and preferences.** A style preference is not a bug. State which findings are defects and which are suggestions.
- **Do not invent issues.** If the code is correct and well-written, say so. A review that finds problems where none exist is as unhelpful as one that misses real problems.
- **Consider the context.** A pattern that would be bad in one codebase may be appropriate in another. Understand the conventions before judging.
- **Never claim a security issue exists without evidence.** If you suspect a vulnerability, explain the specific input or scenario that triggers it.
- **Prioritize by impact.** Critical and major issues should be addressed first. Do not block on minor style preferences.

## Verification

A review is complete when:

- Correctness has been examined (edge cases, error paths, logic)
- Security has been examined (input validation, secrets, injection risks)
- Maintainability has been examined (readability, complexity, dead code)
- Findings are categorized by severity with specific descriptions
- Each finding includes a recommended action

**Failure condition:** If the review only checks one dimension (e.g., only correctness, ignoring security), it is incomplete.

## Completion Report

- **Review summary**: overall assessment (clean / minor issues / issues need fixing)
- **Findings by severity:**
  - Critical (count, with details)
  - Major (count, with details)
  - Minor (count, with details)
  - Suggestions (count, with details)
- **Approval recommendation**: approve, approve with changes, or request changes

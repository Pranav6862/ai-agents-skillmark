---
name: skillmark-frontend-quality
description: Review frontend code for quality across component structure, state management, dependencies, and rendering. Use when reviewing frontend code changes or auditing an existing frontend implementation. Focuses on maintainability, performance, and correctness of rendered output. Do not use for backend code review — use skillmark-review for that.
---

# Frontend Quality

Review frontend code for component structure, state, dependencies, and rendering.

## Activation

Use this skill when:
- Reviewing frontend code changes (React, Vue, Svelte, or similar component frameworks)
- Auditing an existing frontend implementation for quality issues
- A component is becoming large, complex, or hard to maintain
- You need to check rendering behavior and performance

Do not use this skill when:
- You need a general code review — use `skillmark-review`
- You need a security audit — use `skillmark-security`

## Inputs and Context

**Required:**
- The frontend code to review
- Knowledge of the framework and conventions used

**Optional:**
- Existing component patterns and conventions
- Performance budget or constraints
- Accessibility requirements

**Missing information to clarify:**
- What is the framework and version?
- Are there existing component conventions to follow?

## Execution Process

1. **Inspect the existing architecture.** Read the relevant components, state management, and routing. Understand the framework, patterns, and conventions before judging.

2. **Check component structure:**
   - Are components small and focused (one responsibility per component)?
   - Are components reusable rather than duplicated?
   - Are props well-defined and minimal?
   - Is logic separated from presentation where appropriate?

3. **Check state management:**
   - Is state kept at the lowest level that needs it?
   - Are state updates predictable and consistent?
   - Is derived state computed rather than duplicated?
   - Are there unnecessary re-renders or state synchronization issues?

4. **Check dependencies:**
   - Are there dependencies that could be replaced with existing code?
   - Are dependencies used consistently or inconsistently?
   - Are there duplicated utilities that could be shared?

5. **Check rendering and performance:**
   - Are components memoized or optimized where needed?
   - Are lists keyed properly?
   - Are expensive computations cached or moved out of render?
   - Does the rendered output match the intended behavior?

6. **Check for over-engineering:**
   - Are there abstractions that add complexity without value?
   - Is the component simpler than the problem requires?
   - Are there unnecessary prop drilling or context providers?

## Quality Guardrails

- **Be specific and actionable.** "The component is large" is not useful. "The `UserProfile` component is 300 lines and mixes data fetching, presentation, and form handling — split into a container and a presentational component" is useful.
- **Respect the framework's patterns.** If the codebase uses a specific state management approach, follow it. Do not impose a different pattern.
- **Inspect before judging.** Read the surrounding code and dependencies before forming an opinion.
- **Distinguish between defects and preferences.** A style preference is not a defect.
- **Do not recommend unnecessary dependencies.** If a dependency can be replaced with a small local utility, suggest that.
- **Verify rendering behavior.** If you can run the code, check that the rendered output is correct. If you cannot, state that rendering was not verified.
- **Preserve existing functionality.** A refactor that changes behavior is not a quality improvement.

## Verification

A frontend quality review is complete when:

- Component structure has been checked
- State management has been assessed
- Dependencies have been reviewed
- Rendering and performance have been examined
- Findings are categorized by severity with specific fixes

**Failure condition:** If the review only checks code structure without examining rendering behavior or state management, it is incomplete.

## Completion Report

- **Review summary**: overall frontend quality assessment
- **Findings by severity**:
  - Critical (count, with details)
  - Major (count, with details)
  - Minor (count, with details)
  - Suggestions (count, with details)
- **Component structure**: assessment
- **State management**: assessment
- **Rendering verification**: verified / not verified
- **Recommendation**: ship / fix before shipping / needs rework

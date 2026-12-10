---
name: skillmark-ui-implementation
description: Implement UI components with quality guardrails for design, accessibility, and maintainability. Use when building a new UI component or page and you need to ensure it is well-structured, accessible, and consistent. Covers the implementation process from inspection to verification. Do not use for reviewing existing code — use skillmark-frontend-quality for that.
---

# UI Implementation

Implement UI components with design, accessibility, and maintainability guardrails.

## Activation

Use this skill when:
- Building a new UI component, page, or screen
- Implementing a design that has been reviewed or specified
- You need to build a UI that follows quality principles from the start

Do not use this skill when:
- You need to review existing code — use `skillmark-frontend-quality`
- You need to audit a completed UI — use `skillmark-ui-review`

## Inputs and Context

**Required:**
- A description of what to build (component, page, or feature)
- The framework and styling approach used in the project

**Optional:**
- A design spec or reviewed design
- Existing component patterns to follow
- Design system tokens

**Missing information to clarify:**
- What framework and styling approach is used?
- Are there existing components that can be reused?

## Execution Process

1. **Inspect the existing project.** Read the relevant components, styling, and patterns. Understand the framework, routing, and conventions before writing code.
2. **Identify reusable components.** Check if existing components can fulfill part of the requirement. Reuse rather than reinvent.
3. **Check the design system.** Use existing tokens for colors, spacing, typography, radii, and shadows. Do not hardcode values.
4. **Implement the component:**
   - Start with the semantic HTML structure
   - Add styling using the project's approach (CSS modules, Tailwind, styled components, etc.)
   - Follow existing component patterns and conventions
   - Keep the component focused — one responsibility per component
5. **Handle states.** Implement loading, empty, error, and success states if applicable.
6. **Add accessibility:**
   - Use semantic HTML elements
   - Add proper labels and ARIA attributes where needed
   - Ensure keyboard navigation works
   - Add `prefers-reduced-motion` handling if animation is used
7. **Verify rendering.** Run the component or check the rendered output. Do not assume the implementation works.

## Quality Guardrails

- **Inspect before implementing.** Never write UI code without understanding the existing project structure.
- **Reuse existing components.** If a button, card, or layout pattern exists, use it. Do not create a duplicate.
- **Use design system tokens.** No hardcoded colors, spacing, or typography values.
- **Keep components small and focused.** A component should do one thing well. Split large components.
- **Implement all relevant states.** A component that only handles the happy path is incomplete.
- **Verify actual rendering.** Run the code and check the output. Do not assume it works.
- **Do not introduce new dependencies** unless the existing stack cannot handle the requirement.
- **Preserve existing functionality.** Do not modify unrelated components or styles.
- **Distinguish between verified and assumed.** "I rendered the component at 375px and it looks correct" is verified. "This should work" is an assumption.

## Verification

A UI implementation is complete when:

- The component has been inspected against the existing project patterns
- Design system tokens are used (no hardcoded values)
- All relevant states are implemented
- Accessibility has been addressed (semantic HTML, keyboard, labels)
- Rendering has been verified (not assumed)
- No existing functionality has been broken

**Failure condition:** If rendering was not verified, or if the component uses hardcoded values that bypass the design system, the implementation is incomplete.

## Completion Report

- **Component implemented** (description)
- **Files changed** (list)
- **Design system tokens used** (list)
- **States implemented** (loading, empty, error, success — which are applicable)
- **Accessibility** (semantic HTML, keyboard, ARIA — what was done)
- **Rendering verification**: verified / not verified
- **Reusable components reused** (list)
- **Remaining issues** (if any)

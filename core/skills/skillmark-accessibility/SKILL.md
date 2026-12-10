---
name: skillmark-accessibility
description: Audit and fix accessibility issues in a user interface. Use when a UI needs to be checked for contrast, keyboard navigation, focus states, semantic markup, or screen reader compatibility. Produces specific, actionable fixes. Do not use for general UI quality — use skillmark-ui-review for that.
---

# Accessibility

Audit and fix accessibility issues in a user interface.

## Activation

Use this skill when:
- A UI needs to be checked for accessibility before shipping
- You need to verify keyboard navigation, focus states, or screen reader compatibility
- A user has reported an accessibility issue
- A component or page needs to meet accessibility standards (WCAG)

Do not use this skill when:
- You need a general UI quality review — use `skillmark-ui-review`
- The UI is a non-interactive static image or document

## Inputs and Context

**Required:**
- The UI to audit — code, rendered output, or a description of the interface
- Knowledge of the accessibility standard being targeted (e.g., WCAG 2.1 AA)

**Optional:**
- Existing accessibility patterns in the codebase
- Automated accessibility testing results
- Screen reader or assistive technology context

**Missing information to clarify:**
- What is the target accessibility standard? (WCAG level A, AA, or AAA)
- Are there specific accessibility requirements from users or compliance needs?

## Execution Process

1. **Check contrast:**
   - Do all text and interactive elements meet the minimum contrast ratio (4.5:1 for normal text, 3:1 for large text)?
   - Are color-only cues supplemented with text or icons? (Do not rely on color alone to convey meaning)
   - Are focus indicators visible against all backgrounds?

2. **Check keyboard navigation:**
   - Can all interactive elements be reached and operated with the keyboard alone?
   - Is the tab order logical and predictable?
   - Are focus states visible and distinct from hover states?
   - Are modal dialogs, dropdowns, and menus keyboard-accessible?

3. **Check semantic markup:**
   - Are the correct HTML elements used (buttons, links, headings, labels)?
   - Are form fields properly labeled with associated label elements?
   - Are images given descriptive alt text (or empty alt for decorative images)?
   - Are heading levels logical and not skipped?

4. **Check screen reader compatibility:**
   - Are dynamic changes announced (e.g., loading, success, error) with ARIA live regions?
   - Are ARIA attributes used correctly and not overused?
   - Are interactive elements given descriptive accessible names?

5. **Check motion and interaction:**
   - Does the UI respect `prefers-reduced-motion`?
   - Are there timeouts or auto-advancing content that need to be paused or extended?

6. **Categorize findings** by severity:
   - **Critical**: blocks a user from completing a task (unreachable button, unlabeled form field)
   - **Major**: significantly degrades experience (invisible focus, missing alt text on meaningful image)
   - **Minor**: improves experience but is not blocking (suboptimal contrast, missing ARIA label on decorative element)

## Quality Guardrails

- **Be specific.** "The button is not accessible" is not useful. "The submit button has no `aria-label` and its text is rendered as an icon — add an accessible name" is useful.
- **Test with actual tools.** If automated testing tools are available, use them. If manual testing is needed, describe the specific test performed.
- **Do not rely on color alone.** If an error is indicated only by red text, flag it — add an icon or text label.
- **Do not overuse ARIA.** ARIA should supplement native HTML, not replace it. If a native element does the job, use it.
- **Never claim an accessibility issue exists without evidence.** Describe the specific element, the problem, and the expected behavior.
- **Distinguish between confirmed and potential issues.** "This button is not keyboard-reachable — tab order skips it" is confirmed. "This might be hard to read" is potential.
- **Preserve existing accessibility patterns.** If the codebase has established accessibility conventions, follow them.

## Verification

An accessibility audit is complete when:

- Contrast has been checked
- Keyboard navigation has been verified
- Semantic markup has been reviewed
- Screen reader compatibility has been assessed
- Findings are categorized by severity with specific fixes

**Failure condition:** If the audit only checks one dimension (e.g., only contrast, ignoring keyboard navigation), it is incomplete.

## Completion Report

- **Audit scope** (what was reviewed, standard targeted)
- **Findings by severity**:
  - Critical (count, with details and fixes)
  - Major (count, with details and fixes)
  - Minor (count, with details and fixes)
- **Keyboard navigation**: verified / issues found
- **Contrast**: verified / issues found
- **Recommendation**: accessible / accessible with fixes / not accessible

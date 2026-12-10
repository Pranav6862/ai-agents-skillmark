---
name: skillmark-ui-review
description: Review a user interface for quality across hierarchy, spacing, typography, states and responsiveness. Use when a UI has been built or modified and needs a structured quality audit. Identifies specific issues with actionable fixes. Do not use for code quality review — use skillmark-frontend-quality for that.
---

# UI Review

Audit a user interface for design and usability quality.

## Activation

Use this skill when:
- A UI has been built or modified and needs a quality review before shipping
- You need to assess an interface for visual hierarchy, spacing, typography, or state coverage
- A design looks generic or unpolished and you need to identify specific issues
- You are reviewing a component, page, or screen for design quality

Do not use this skill when:
- You need to review code quality or implementation — use `skillmark-frontend-quality`
- You need to check accessibility specifically — use `skillmark-accessibility`
- You need to check responsive breakpoints specifically — use `skillmark-responsive`

## Inputs and Context

**Required:**
- The UI to review — rendered output, screenshots, or the component code
- A sense of what the UI is supposed to accomplish

**Optional:**
- Design tokens or a design system the UI should follow
- Existing design guidelines or component library

**Missing information to clarify:**
- Is there an existing design system or tokens this UI should follow?
- What is the target viewport or device context?

## Execution Process

1. **Understand the purpose.** What is this UI trying to help the user do? Read the surrounding context, labels, and flow before judging.
2. **Check visual hierarchy:**
   - Is the most important information the most visually prominent?
   - Are heading sizes, weights, and colors consistent and purposeful?
   - Is there a clear reading order?
3. **Check spacing and layout:**
   - Are spacing values consistent (using a scale, not arbitrary values)?
   - Is there enough spacing between related elements and grouping?
   - Are elements aligned consistently?
4. **Check typography:**
   - Are font sizes, weights, and line heights consistent?
   - Is text readable at the intended size and contrast?
   - Are headings styled with purpose, not just "big text"?
5. **Check state coverage:**
   - Does the UI handle loading, empty, error, and success states?
   - Are states communicated clearly to the user?
6. **Check for generic patterns:**
   - Are there excessive gradients, glassmorphism, or decorative effects without purpose?
   - Is the layout a repetitive card grid without variation?
   - Is typography arbitrary or oversized?

## Quality Guardrails

- **Be specific.** "The spacing looks off" is not useful. "The gap between the heading and the first paragraph is 8px while the gap between paragraphs is 16px — align them to the same scale" is useful.
- **Inspect the existing implementation.** If a design system exists, check the UI against it before proposing changes.
- **Distinguish between defects and preferences.** A style preference is not a defect. State which findings are defects and which are suggestions.
- **Do not invent problems.** If the UI is well-designed, say so.
- **Preserve established design identity.** Do not replace an existing design with an unrelated template.
- **Avoid decorative suggestions.** Only recommend changes that improve clarity, usability, or consistency.
- **Never claim a visual issue exists without evidence.** Describe the specific element and the problem.

## Verification

A UI review is complete when:

- Visual hierarchy has been checked
- Spacing and layout have been checked
- Typography has been checked
- State coverage has been checked
- Generic patterns have been identified (if present)
- Findings are categorized by severity with specific descriptions

**Failure condition:** If the review only checks one dimension, or if findings are vague, it is insufficient.

## Completion Report

- **Review summary**: overall assessment
- **Findings by severity**:
  - Critical (count, with details)
  - Major (count, with details)
  - Minor (count, with details)
  - Suggestions (count, with details)
- **State coverage**: loading, empty, error, success — covered or missing
- **Recommendation**: ship / fix before shipping / needs rework

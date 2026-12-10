---
name: skillmark-responsive
description: Design and verify responsive layouts across desktop, tablet and mobile. Use when building or reviewing a UI that must work across viewport sizes. Inspects breakpoints, layout behavior, and touch targets. Do not use for general UI quality — use skillmark-ui-review for that.
---

# Responsive

Design and verify responsive layouts across device sizes.

## Activation

Use this skill when:
- Building a new UI that must work across multiple viewport sizes
- Reviewing an existing layout for responsive issues
- A layout breaks or looks wrong on mobile, tablet, or desktop
- You need to define breakpoint strategy for a component or page

Do not use this skill when:
- You need a general UI quality review — use `skillmark-ui-review`
- The UI is a fixed-size component (e.g., a generated image) that does not need to be responsive

## Inputs and Context

**Required:**
- The UI or layout to make responsive
- The target viewport sizes (desktop, tablet, mobile)

**Optional:**
- Existing breakpoint conventions in the codebase
- Component library or design system breakpoints
- Device-specific constraints (e.g., mobile-only features)

**Missing information to clarify:**
- What are the minimum supported viewport sizes?
- Are there specific devices or platforms that need special handling?

## Execution Process

1. **Inspect the existing layout.** Read the component code, CSS, and framework routing. Understand how the layout is currently structured before changing it.
2. **Identify the breakpoint strategy:**
   - Mobile-first (base styles for mobile, progressive enhancement for larger) is preferred
   - Define breakpoints that match the existing design system or framework conventions
   - Use consistent breakpoint values — do not invent arbitrary ones
3. **Check layout behavior at each breakpoint:**
   - **Mobile**: Does content stack vertically? Are touch targets large enough (minimum 44px)? Does text remain readable?
   - **Tablet**: Does the layout use available space without excessive whitespace? Do multi-column layouts work?
   - **Desktop**: Does the layout use the available width without stretching content too far?
4. **Verify interactive elements:**
   - Are buttons, links, and inputs touch-friendly on mobile?
   - Are hover-only interactions replaced with touch-friendly alternatives on mobile?
   - Are dropdowns, modals, and menus accessible on small screens?
5. **Test actual rendering.** Resize the viewport or test on real devices. Do not assume a layout works based on CSS alone.
6. **Document the breakpoint behavior** for each component.

## Quality Guardrails

- **Prefer mobile-first.** Start with mobile styles and enhance for larger screens. This is simpler and more maintainable than desktop-first with overrides.
- **Use the existing breakpoint system.** If the codebase uses specific breakpoints, follow them. Do not introduce new ones without justification.
- **Test on real viewport sizes.** Resizing a browser window is not the same as testing on a real device. If you cannot test on a device, state that.
- **Ensure touch targets.** Buttons, links, and interactive elements should be at least 44×44 pixels on touch devices.
- **Do not hide content to "fix" responsiveness.** Hiding elements on mobile often breaks functionality. Rearrange or simplify instead.
- **Avoid horizontal scroll.** A layout that requires horizontal scrolling on mobile is a responsiveness failure.
- **Distinguish between verified and assumed.** "I tested at 375px width" is verified. "This should work on mobile" is an assumption.

## Verification

A responsive check is complete when:

- The layout has been tested at each target breakpoint
- Touch targets meet the minimum size requirement
- No horizontal scrolling occurs at any breakpoint
- Interactive elements work on touch devices
- Breakpoint behavior is documented

**Failure condition:** If the layout was only checked at one viewport size, or if responsiveness was assumed rather than tested, the check is incomplete.

## Completion Report

- **Breakpoint strategy** used
- **Tested viewports** (list of sizes tested)
- **Issues found** at each breakpoint (with details)
- **Fixes applied** (what was changed)
- **Touch target verification** (pass/fail)
- **Verification status**: fully tested / partially tested / not tested

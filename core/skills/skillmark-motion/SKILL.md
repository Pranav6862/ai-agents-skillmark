---
name: skillmark-motion
description: Evaluate and improve animation and interaction patterns in a user interface. Use when a UI has motion that feels generic, unnecessary, or jarring, or when you need to add purposeful animation. Focuses on animations that improve understanding or interaction. Do not use for general UI review — use skillmark-ui-review for that.
---

# Motion

Evaluate and improve animation and interaction patterns in a user interface.

## Activation

Use this skill when:
- A UI has animations that feel generic, excessive, or unnecessary
- You need to add purposeful animation to an interface
- Motion is causing usability issues (distraction, jank, reduced-motion problems)
- A design system needs animation guidelines

Do not use this skill when:
- You need a general UI quality review — use `skillmark-ui-review`
- The UI has no animation and none is needed — do not add motion for the sake of it

## Inputs and Context

**Required:**
- The UI or component with animation
- A sense of what the animation is supposed to accomplish

**Optional:**
- Existing animation libraries or patterns in the codebase
- Design system motion guidelines
- Performance constraints

**Missing information to clarify:**
- Is there an existing motion design system or guidelines?
- Are there performance constraints that limit animation options?

## Execution Process

1. **Survey existing animation.** List every animation in the interface: transitions, transforms, keyframes, JS-driven animation. Understand what each one does and whether it serves a purpose.

2. **Evaluate each animation against purpose:**
   - Does it guide the user's attention to something important?
   - Does it explain a state change (content appearing, disappearing, moving)?
   - Does it provide feedback for an interaction?
   - Is it purely decorative?

3. **Identify problems:**
   - **Generic patterns**: default easing curves, uniform durations, bounce-on-everything
   - **Excessive motion**: animations on non-essential elements, long transition durations
   - **Performance issues**: animating properties that trigger layout or paint, not just transform/opacity
   - **Reduced-motion gaps**: no `prefers-reduced-motion` handling

4. **Propose improvements:**
   - Remove decorative animation that serves no purpose
   - Replace generic easing with purposeful curves (ease-out for entrances, ease-in for exits)
   - Use transform and opacity for animations (GPU-accelerated, no layout trigger)
   - Add `prefers-reduced-motion` handling to respect user preferences
   - Set appropriate durations — most UI animations should be 150-300ms

5. **Verify actual behavior.** Inspect the rendered output. Animations that look fine in code may be janky in practice.

## Quality Guardrails

- **Animation must serve a purpose.** If an animation does not guide attention, explain a change, or provide feedback, it is decorative — flag it.
- **Do not add animation for the sake of it.** A still interface that works well is better than a moving one that distracts.
- **Prefer transform and opacity.** Animating `width`, `height`, `top`, `left`, or other layout-triggering properties causes performance issues.
- **Always handle `prefers-reduced-motion`.** Users who prefer reduced motion should get static or gently cross-faded transitions.
- **Do not use bounce or elastic for standard UI.** Bounce belongs on physical, momentum-driven interactions — not on buttons and menus.
- **Distinguish between verified and assumed.** "The animation runs at 60fps" is verified. "This should be smooth" is an assumption.
- **Respect existing patterns.** If the codebase has established animation conventions, follow them.

## Verification

A motion review is complete when:

- Every animation in the interface has been inventoried
- Each animation has been evaluated for purpose
- Problems have been identified with specific descriptions
- `prefers-reduced-motion` has been checked
- Proposed changes are specific and actionable

**Failure condition:** If the review only checks for the presence of animation without evaluating purpose or performance, it is incomplete.

## Completion Report

- **Animation inventory** (count, what each does)
- **Purposeful animations** (list)
- **Decorative animations** (list, with recommendation to remove or keep)
- **Problems found** (generic patterns, performance issues, reduced-motion gaps)
- **Proposed changes** (specific, with code references)
- **Verification status**: reviewed / changes applied / needs testing

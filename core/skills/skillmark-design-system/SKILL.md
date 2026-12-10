---
name: skillmark-design-system
description: Ensure interface consistency with an existing design system. Use when building or modifying UI components that must follow established design tokens, spacing, typography, and component patterns. Preserves design system integrity while allowing necessary extensions. Do not use for general UI review — use skillmark-ui-review for that.
---

# Design System

Ensure interface consistency with an existing design system.

## Activation

Use this skill when:
- Building or modifying UI that must follow an existing design system
- A component deviates from the established design tokens or patterns
- You need to extend a design system with a new component
- A UI has inconsistent spacing, colors, or typography that should follow a system

Do not use this skill when:
- There is no design system — establish one first, or use `skillmark-ui-review`
- You need a general UI quality review — use `skillmark-ui-review`

## Inputs and Context

**Required:**
- The UI or component to check against the design system
- Knowledge of the existing design system (tokens, components, patterns)

**Optional:**
- Design system documentation or source files
- Existing component library
- Token definitions (colors, spacing, typography, radii, shadows)

**Missing information to clarify:**
- Where is the design system defined? (CSS variables, tokens file, component library)
- Are there documented patterns for the component being built?

## Execution Process

1. **Locate and read the design system.** Find the token definitions, component patterns, and documentation. Understand what the system defines before checking compliance.

2. **Check token usage:**
   - Are colors from the defined palette, not arbitrary hex values?
   - Are spacing values from the defined scale, not arbitrary pixel values?
   - Are typography sizes, weights, and line heights from the defined scale?
   - Are radii, shadows, and border widths from the defined values?

3. **Check component patterns:**
   - Does the component follow the established pattern for similar components?
   - Are variants (primary, secondary, danger, etc.) defined and used consistently?
   - Are interactive states (hover, focus, active, disabled) handled consistently?

4. **Check for deviations:**
   - Identify any values that do not match the design system
   - Determine if the deviation is intentional (a new token is needed) or accidental (a mistake)
   - For intentional deviations, propose adding a new token to the system rather than hardcoding

5. **Propose fixes:**
   - Replace hardcoded values with design system tokens
   - Add new tokens to the system if a legitimate new value is needed
   - Replace ad-hoc component patterns with the established pattern
   - Document any intentional extensions

## Quality Guardrails

- **Always inspect the existing design system first.** Do not assume what tokens exist — read the actual definitions.
- **Prefer tokens over hardcoded values.** Every hardcoded value is a potential source of inconsistency.
- **Do not break existing tokens.** If a value needs to change, propose a new token or update the system deliberately.
- **Distinguish between intentional and accidental deviations.** A new component may need a new token — that is a legitimate extension, not a violation.
- **Do not impose a design system that does not exist.** If no system exists, this skill is not applicable.
- **Preserve existing design identity.** The goal is consistency with the established system, not to replace it.
- **Be specific.** "Uses a non-system color" is vague. "The button background uses `#4a90e2` but the design system defines `--color-primary: #2563eb` — use the token" is specific.

## Verification

A design system check is complete when:

- The design system has been inspected and understood
- Token usage has been checked for all relevant properties
- Component patterns have been verified against the established patterns
- Deviations have been identified and categorized (intentional vs. accidental)
- Fixes have been proposed with specific token references

**Failure condition:** If the check was performed without reading the actual design system definitions, it is not a valid check.

## Completion Report

- **Design system inspected**: location and scope
- **Token compliance**: compliant / deviations found
- **Deviations found** (grouped by: accidental hardcoded value, intentional extension needed)
- **Fixes proposed** (specific token or pattern references)
- **New tokens needed** (if any, with justification)
- **Recommendation**: compliant / compliant with fixes / needs extension

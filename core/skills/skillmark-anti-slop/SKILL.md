---
name: skillmark-anti-slop
description: Detect and eliminate generic AI-generated design patterns. Use when an interface has the tell-tale signs of AI-generated UI — generic gradients, glassmorphism, excessive shadows, repetitive card layouts, arbitrary typography — and needs to be made distinctive and purposeful. Do not use for general UI review — use skillmark-ui-review for that.
---

# Anti-Slop

Identify and remove the design patterns that make AI-generated interfaces look generic.

## Activation

Use this skill when:
- An interface looks "AI-generated" and you need to identify the specific patterns causing it
- You need to audit a design for generic patterns before shipping
- A UI has excessive decorative effects that serve no purpose
- You want to make an AI-built interface look distinctive and intentional

Do not use this skill when:
- You need a general UI quality review — use `skillmark-ui-review`
- The interface has no design issues — do not invent problems

## Inputs and Context

**Required:**
- The interface to audit — rendered output, code, or screenshots
- A sense of what the interface is supposed to accomplish

**Optional:**
- Existing design system or brand guidelines
- Target audience or product context

## Execution Process

1. **Survey the interface for generic patterns.** Check for each category:

   **Visual effects without purpose:**
   - Gradients used as backgrounds or on buttons without a functional reason
   - Glassmorphism (backdrop-blur on arbitrary surfaces) without a specific need
   - Excessive box shadows stacked on multiple layers
   - Decorative borders, glows, or neon effects on standard elements

   **Typography issues:**
   - Arbitrary oversized headings that break the visual scale
   - Multiple font families or weights without a system
   - Text that is too small or too low-contrast
   - Body text that is visually identical to headings

   **Layout patterns:**
   - Repetitive card grids with identical sizing and spacing
   - Centered everything with no variation
   - Content crammed into equal-width columns regardless of content
   - Excessive whitespace that creates empty space rather than breathing room

   **Content issues:**
   - Placeholder content ("Lorem ipsum", "Sample data") in finished interfaces
   - Generic copy ("Welcome to our platform", "Build amazing things")
   - Invented features, data, or testimonials that do not exist in the product

2. **Assess each pattern's impact.** Is it a minor style choice or a pattern that makes the entire interface feel generic? Prioritize by how much it contributes to the "AI slop" feeling.

3. **Propose specific removals or replacements:**
   - Replace decorative gradients with solid, purposeful color choices
   - Remove glassmorphism where it adds complexity without value
   - Simplify shadow layers to one consistent elevation
   - Normalize typography to a clear, consistent scale
   - Vary layout to reflect content importance

4. **Preserve what works.** Not every AI-generated UI is bad. Identify what is already purposeful and leave it alone.

## Quality Guardrails

- **Be specific about what to remove.** "Remove the gradient" is clear. "The interface feels generic" is not.
- **Explain the trade-off.** Removing a gradient is a trade-off — it may reduce visual interest. State what replaces it.
- **Do not remove functional design.** Some gradients are intentional (e.g., data visualizations, loading states). Only flag decorative patterns.
- **Do not replace useful existing design with an unrelated template.** The goal is to remove generic patterns, not to impose a different aesthetic.
- **Never claim a pattern is "slop" without evidence.** Describe the specific element and why it is generic.
- **Distinguish between decorative and functional.** A gradient on a data chart is functional. A gradient on a button is decorative.
- **Do not invent design problems.** If the interface is distinctive, say so.

## Verification

An anti-slop audit is complete when:

- Each pattern category has been checked
- Each identified pattern has a specific description and location
- Each pattern has a proposed fix (remove, replace, or simplify)
- Functional design elements have been distinguished from decorative ones
- The interface has been assessed for overall distinctiveness

**Failure condition:** If the audit only flags patterns without proposing fixes, or if it flags functional design as slop, it is incomplete or incorrect.

## Completion Report

- **Audit summary**: how generic the interface is (not generic / slightly generic / very generic)
- **Patterns found** (grouped by category, each with location and proposed fix)
- **What to preserve** (elements that are already purposeful)
- **Priority fixes** (patterns with the highest impact on distinctiveness)
- **Recommendation**: ship / fix before shipping / needs rework

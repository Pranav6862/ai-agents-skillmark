---
name: skillmark-debt
description: Assess and prioritize technical debt in a codebase. Use when code works but needs a quality assessment, or when planning maintenance work. Identifies debt sources, evaluates their impact, and produces a prioritized improvement plan. Do not use for active feature development — use skillmark-execute for that.
---

# Debt

Assess and prioritize technical debt in an existing codebase.

## Activation

Use this skill when:
- A codebase works but you need to understand its quality issues
- Planning maintenance work and need to prioritize what to fix
- A module or system is becoming hard to maintain
- You need to communicate technical debt to stakeholders

Do not use this skill when:
- You are implementing a new feature — use `skillmark-execute`
- You are debugging a specific issue — use `skillmark-debug`

## Inputs and Context

**Required:**
- The codebase or module to assess
- A sense of what the code is supposed to do

**Optional:**
- Existing tests and their coverage
- Known issues or complaints from developers
- Architecture or design documentation

**Missing information to clarify:**
- What is the constraint on fixing debt? (time budget, feature deadlines, risk tolerance)
- Are there specific areas of concern, or is this a general assessment?

## Execution Process

1. **Survey the codebase.** Read the code, understand its structure, and identify areas that are difficult to maintain, extend, or debug.
2. **Identify debt sources.** Look for:
   - **Missing tests**: code with no or insufficient test coverage
   - **Duplicated logic**: the same logic implemented in multiple places
   - **Complexity**: functions or modules that are harder to understand than the problem requires
   - **Dependencies**: outdated, unused, or unnecessary dependencies
   - **Architecture drift**: code that does not match its intended architecture
   - **Error handling**: missing or inconsistent error handling
   - **Documentation**: missing or outdated documentation
   - **Performance**: known performance issues that are not addressed
3. **Evaluate the impact** of each debt item:
   - **Frequency**: how often does this debt cause problems? (daily, occasionally, never)
   - **Severity**: how bad is the impact when it causes problems? (minor annoyance, significant workaround, blocks progress)
   - **Effort**: how much work is required to fix it? (small change, significant refactor, major rewrite)
4. **Calculate a priority score:**
   - High priority: high frequency × high severity × low effort
   - Low priority: low frequency × low severity × high effort
5. **Produce a prioritized plan:**
   - Quick wins (high impact, low effort) — fix first
   - Strategic improvements (high impact, higher effort) — plan and schedule
   - Low-priority items (low impact or high effort) — document but defer
6. **Distinguish between debt and preference.** Not every code style choice is debt. A pattern you would do differently is not necessarily debt — it is debt only if it actively causes problems.

## Quality Guardrails

- **Define what debt means in this context.** Debt is not "code I would write differently." It is "code that causes measurable problems."
- **Do not inflate debt.** A codebase with no tests is not "critical debt" if it is a stable, well-understood module. Assess impact, not aesthetics.
- **Distinguish between technical debt and feature debt.** Feature debt (missing features) is a product decision, not a code quality issue. Focus on technical debt.
- **Be honest about effort.** If fixing something requires a major rewrite, say so. Do not underestimate effort to make a plan look easier.
- **Prioritize by impact, not by ease.** The most impactful debt should be addressed first, not the easiest thing to fix.
- **Do not propose rewriting everything.** Refactoring is risky and expensive. Target specific, high-impact issues.
- **Provide evidence.** "This module has no tests and is modified frequently, leading to regressions" is evidence-based. "This code is messy" is not.

## Verification

A debt assessment is complete when:

- The codebase has been surveyed
- Debt sources are identified with evidence
- Each item has an impact assessment (frequency, severity, effort)
- Items are prioritized with a clear scoring method
- The plan distinguishes between quick wins and strategic improvements

**Failure condition:** If the assessment is based on aesthetic judgment rather than measurable impact, or if no prioritization method is used, it is not a useful plan.

## Completion Report

- **Assessment scope** (what was reviewed)
- **Debt items found** (count, grouped by type)
- **Priority ranking** (top items with impact assessment)
- **Quick wins** (high impact, low effort — recommended first)
- **Strategic improvements** (high impact, higher effort — plan and schedule)
- **Low-priority items** (documented, deferred)
- **Summary** (overall codebase health and recommended focus)

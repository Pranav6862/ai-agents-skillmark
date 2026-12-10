---
name: skillmark-discover
description: Understand a problem before changing anything. Use when starting a new feature, investigating a bug report, or deciding what to build. Explores the problem space, identifies users and their goals, and produces a clear requirements brief. Do not use for tasks where requirements are already fully specified.
---

# Discover

Understand the problem before writing any code or changing any system.

## Activation

Use this skill when:
- Starting a new feature, project, or significant change
- Receiving a bug report or user complaint and needing to understand the root cause
- Receiving a vague request that needs clarification before work can begin
- Deciding whether a proposed change is worth doing

Do not use this skill when:
- Requirements are already fully specified and approved
- You are in the middle of implementation and just need to finish a known task
- The task is a simple, well-understood change with no ambiguity

## Inputs and Context

**Required:**
- The initial request or problem description from the user

**Optional:**
- Existing code, documentation, or specs that relate to the problem
- User feedback, issue trackers, or error reports
- Constraints already known (deadlines, platform, existing dependencies)

**Missing information to clarify:**
- Who is the primary user of this feature or fix?
- What is the expected outcome — what does success look like?
- Are there existing behaviors or features that must be preserved?
- What are the constraints (performance, compatibility, security)?

## Execution Process

1. **Restate the problem** in your own words. If you cannot, the problem is not yet understood — ask clarifying questions.
2. **Identify the user** — who benefits from this change, and what are they trying to accomplish?
3. **Survey the existing system** — read the relevant code, configuration, and documentation before assuming anything. Check what already exists that might solve the problem.
4. **Identify constraints and dependencies** — what platforms, libraries, or architectural decisions limit the solution?
5. **Identify what must be preserved** — which existing features, behaviors, or data must not be broken?
6. **Produce a requirements brief** with:
   - Problem statement (one paragraph)
   - Primary user and their goal
   - Success criteria (observable, testable)
   - Constraints and dependencies
   - Open questions that need answers before implementation

## Quality Guardrails

- **Do not assume** you understand the problem from a title or one-line description. Read the actual context.
- **Do not propose solutions** before understanding the problem. Discover is about understanding, not solving.
- **Inspect existing implementations** — if a similar feature already exists, understand why it works the way it does before suggesting changes.
- **Distinguish verified facts from assumptions.** Label each item in the requirements brief as either confirmed (you verified it) or assumed (needs confirmation).
- **Do not fabricate user needs.** If user information is missing, ask rather than inventing requirements.

## Verification

Before moving to the next stage (scope or plan), confirm:

- The problem can be stated in one clear paragraph
- The primary user is identified
- Success criteria are observable and testable — not vague ("make it fast", "make it better")
- Constraints are listed and understood
- Open questions are documented (if none, state that explicitly)

**Failure condition:** If you cannot produce a requirements brief with testable success criteria, the problem is not yet understood. Return to step 1 and ask more questions.

## Completion Report

When discovery is complete, report:

- **Problem statement**
- **Primary user and goal**
- **Success criteria** (numbered, each testable)
- **Constraints** (if any)
- **Open questions** (if any)
- **Recommended next stage**: scope, plan, or decline with reason

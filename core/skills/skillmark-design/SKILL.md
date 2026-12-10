---
name: skillmark-design
description: Plan architecture and implementation before writing code. Use when scope is defined but the technical approach is unclear. Produces an implementation plan with architecture decisions, interfaces, data flow, and a task breakdown. Do not use for trivial changes where the approach is already obvious.
---

# Design

Plan the technical approach before writing implementation code.

## Activation

Use this skill when:
- Scope is defined and you need to decide how to implement it
- Multiple approaches exist and you need to choose one
- You need to understand how components will interact before building them
- A change touches multiple files or subsystems

Do not use this skill when:
- The change is trivial and the approach is immediately obvious
- You are implementing a well-defined, small task with no architectural decisions to make

## Inputs and Context

**Required:**
- A scoped change with acceptance criteria
- Knowledge of the existing codebase structure

**Optional:**
- Existing architecture documentation or diagrams
- Known constraints (performance, security, compatibility)
- Existing patterns and conventions in the codebase

**Missing information to clarify:**
- Are there existing patterns in the codebase that should be followed or deliberately avoided?
- Are there performance or security requirements that affect the technical approach?

## Execution Process

1. **Survey the existing codebase.** Read the relevant modules, components, and configuration. Understand how the current system works before designing the new approach.
2. **Identify the components** that need to be created, modified, or removed. List each with its responsibility.
3. **Define interfaces** between components — what data passes between them, in what format, and who is responsible for what.
4. **Map the data flow** — trace how a request or data point moves through the system from input to output.
5. **Decide on the approach.** Evaluate options against:
   - Simplicity — the simplest approach that meets the requirements
   - Compatibility — does it fit the existing architecture?
   - Testability — can each piece be verified independently?
   - Dependency cost — what new libraries or infrastructure are required?
6. **Produce an implementation plan** with:
   - Component list (what to build, modify, or remove)
   - Interface definitions (signatures, data shapes)
   - Data flow summary
   - Key decisions and rationale
   - Task breakdown (ordered list of implementable steps)

## Quality Guardrails

- **Prefer the simplest approach that works.** Do not introduce new patterns, libraries, or abstractions unless the existing ones cannot handle the task.
- **Inspect existing code before designing.** If a pattern already exists in the codebase, follow it. If it is flawed, explain why and propose a minimal change.
- **Do not over-engineer.** Design for the current requirements, not hypothetical future ones.
- **Every design decision should have a rationale.** "We chose X because Y" — not just "we chose X."
- **Avoid new dependencies unless necessary.** If a dependency is required, state what it is, what it replaces, and why existing options are insufficient.
- **Design for testability.** Each component should have a clear, observable behavior that can be verified.

## Verification

Before moving to execution:

- Every component has a defined responsibility
- Interfaces between components are specified
- Data flow is traced from input to output
- The chosen approach is the simplest viable one
- Each task in the breakdown is small enough to implement in one focused change

**Failure condition:** If you cannot define how components interact, or if the approach requires new dependencies without clear justification, the design is not ready. Revisit with more codebase inspection.

## Completion Report

- **Components** (created, modified, removed — each with responsibility)
- **Key decisions** and rationale
- **Interface definitions** (if applicable)
- **Data flow summary**
- **Task breakdown** (ordered list)
- **New dependencies** (if any, with justification)
- **Recommended next stage**: execute

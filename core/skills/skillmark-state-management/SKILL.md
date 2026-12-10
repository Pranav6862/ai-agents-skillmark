---
name: skillmark-state-management
description: Manage frontend state predictably and maintainably. Use when a component or application has state that is becoming complex, causing bugs, or hard to reason about. Covers state placement, derived state, synchronization, and avoiding unnecessary re-renders. Do not use for general frontend review — use skillmark-frontend-quality for that.
---

# State Management

Manage frontend state predictably and maintainably.

## Activation

Use this skill when:
- State in a component or application is becoming complex or hard to follow
- You are adding new state and need to decide where it should live
- There are state synchronization bugs (stale data, race conditions, unexpected re-renders)
- You need to choose a state management approach for a new feature

Do not use this skill when:
- You need a general frontend code review — use `skillmark-frontend-quality`
- The state is simple and local — no need for a complex approach

## Inputs and Context

**Required:**
- The component or application with state
- Knowledge of the framework and its state management capabilities

**Optional:**
- Existing state management patterns in the codebase
- State management library in use (Redux, Zustand, Context, etc.)
- Data flow and component hierarchy

**Missing information to clarify:**
- What state management approach is already used in the project?
- Is the state local to a component or shared across multiple components?

## Execution Process

1. **Inspect the existing state architecture.** Read the state management setup, component hierarchy, and data flow. Understand what state exists and how it is used.

2. **Identify state by scope:**
   - **Local state**: state used only by one component (form inputs, UI toggles, modal open/close)
   - **Shared state**: state used by multiple components (user data, cart, theme)
   - **URL state**: state that should be in the URL (filters, pagination, selected tab)
   - **Server state**: data fetched from an API (use appropriate data fetching libraries)

3. **Place state at the lowest appropriate level:**
   - Local state stays in the component
   - Shared state moves to a shared store or context
   - URL state goes in the router
   - Server state is managed by data fetching tools, not duplicated in component state

4. **Check for derived state:**
   - Is state computed from other state? Derive it, do not store it separately
   - Example: `filteredItems` should be computed from `items` and `filter`, not stored independently

5. **Check for state synchronization issues:**
   - Are there race conditions (multiple async requests updating the same state)?
   - Is state being duplicated across multiple places?
   - Are there stale state issues (state not updating when source data changes)?

6. **Check for unnecessary re-renders:**
   - Are components re-rendering when their state has not changed?
   - Is state being passed down through many levels (prop drilling) when it could be scoped better?

7. **Propose fixes:**
   - Move state to the appropriate scope
   - Compute derived state instead of storing it
   - Fix race conditions with proper async handling
   - Scope state to reduce unnecessary re-renders

## Quality Guardrails

- **Place state at the lowest level that needs it.** Do not lift state up prematurely. Global state for component-local state is over-engineering.
- **Derive state, do not duplicate it.** If you can compute a value from other state, compute it. Stored copies drift.
- **Use the right tool for server state.** Do not manually manage fetched data in component state — use the framework's data fetching capabilities.
- **Put state that should be shareable in the URL.** Filters, pagination, and selected views are URL state, not component state.
- **Do not introduce a state management library** if the framework's built-in capabilities are sufficient.
- **Distinguish between verified and assumed.** "I tested that the state updates correctly when the data changes" is verified. "The state should be fine" is an assumption.
- **Preserve existing patterns.** If the codebase has established state management conventions, follow them.
- **Be specific.** "The state is messy" is not useful. "The `filteredItems` array is stored independently and not recomputed when `items` changes — derive it instead" is useful.

## Verification

A state management review is complete when:

- State has been categorized by scope (local, shared, URL, server)
- Derived state has been identified and computed
- Synchronization issues have been checked
- Re-render issues have been assessed
- Fixes have been proposed with specific changes

**Failure condition:** If the review does not address state placement or derived state, it is incomplete.

## Completion Report

- **State architecture inspected** (what state exists, where it lives)
- **State by scope** (local, shared, URL, server — assessment)
- **Derived state** (what should be computed, what is incorrectly stored)
- **Synchronization issues** (found / none)
- **Re-render issues** (found / none)
- **Proposed fixes** (specific changes)
- **Recommendation**: well-managed / fixes needed / needs restructuring

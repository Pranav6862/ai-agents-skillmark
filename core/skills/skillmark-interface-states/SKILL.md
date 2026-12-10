---
name: skillmark-interface-states
description: Design and implement loading, empty, error, and success states for user interfaces. Use when a UI feature needs to communicate async progress, handle missing data, report failures, or confirm success. Focuses on clear state communication and graceful degradation. Do not use for general UI implementation — use skillmark-ui-implementation for that.
---

# Interface States

Design and implement loading, empty, error, and success states.

## Activation

Use this skill when:
- Building a feature that fetches data or performs async operations
- A UI only handles the happy path and needs error or loading states
- Users encounter unclear or unhelpful states (blank screens, generic errors)
- You need to design state transitions for a component or page

Do not use this skill when:
- The feature has no async operations or data fetching
- You need to build the base UI — use `skillmark-ui-implementation`

## Inputs and Context

**Required:**
- The feature or component that needs state handling
- Knowledge of what data or operation is being performed

**Optional:**
- Existing state patterns in the codebase
- Error handling conventions
- Design system components for states (skeletons, empty states, error layouts)

**Missing information to clarify:**
- What are the failure modes? (network errors, validation errors, permission errors, server errors)
- Are there existing state patterns to follow?

## Execution Process

1. **Identify all states.** For each async operation, map out:
   - **Loading**: before data arrives or operation completes
   - **Empty**: when data exists but is empty (no items, no search results)
   - **Error**: when the operation fails
   - **Success**: when the operation completes with data or a result

2. **Design each state:**

   **Loading:**
   - Use skeleton screens or placeholders that match the final layout dimensions
   - Avoid generic spinners alone — show where content will appear
   - Keep the layout stable to avoid layout shift when data arrives

   **Empty:**
   - Explain what the user is looking at and why it is empty
   - Provide a clear next action (e.g., "Create your first item", "Browse all items")
   - Do not show a blank screen or a generic "No data" message

   **Error:**
   - State what went wrong in plain language
   - Provide a recovery action (retry, check connection, contact support)
   - Do not expose raw error codes or stack traces to users
   - Distinguish between user-fixable errors (validation, permission) and system errors (server down)

   **Success:**
   - Confirm the operation completed
   - Show the result or navigate to the result
   - For destructive actions, require confirmation before proceeding

3. **Implement state transitions:**
   - Ensure states transition smoothly without jarring layout shifts
   - Handle race conditions (data arriving after a new request starts)
   - Handle slow responses (timeout, cancellation)

4. **Verify actual behavior.** Test each state by triggering the relevant conditions. Do not assume the states work.

## Quality Guardrails

- **Never show a blank screen.** If data is loading or has failed, the user should see something informative.
- **Do not expose technical details to users.** Raw error codes, stack traces, and internal paths belong in logs, not in the UI.
- **Provide recovery actions.** An error without a next step leaves the user stuck.
- **Use skeletons, not spinners alone.** Skeleton screens reduce perceived latency and prevent layout shift.
- **Distinguish between error types.** A validation error ("Enter a valid email") is different from a server error ("Something went wrong. Try again").
- **Test failure paths.** Most bugs live in error handling. If you only test the happy path, you have not tested the feature.
- **Distinguish between verified and assumed.** "I tested the error state by simulating a network failure" is verified. "The error state should work" is an assumption.

## Verification

An interface state implementation is complete when:

- Loading, empty, error, and success states have all been designed
- Each state has a clear, user-friendly message and action
- State transitions are smooth (no jarring layout shift)
- Each state has been tested (not assumed)
- Technical details are not exposed to users

**Failure condition:** If only the success state has been implemented, or if states were not tested, the implementation is incomplete.

## Completion Report

- **States implemented** (loading, empty, error, success — which are applicable)
- **Loading approach** (skeleton, spinner, etc.)
- **Empty state** (message and action)
- **Error states** (types handled, messages, recovery actions)
- **Success state** (confirmation approach)
- **State transitions** (tested / not tested)
- **Remaining gaps** (if any)

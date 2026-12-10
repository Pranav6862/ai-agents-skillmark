---
name: skillmark-debug
description: "Diagnose and fix bugs systematically. Use when code is not working as expected, a test is failing, or an error is occurring. Applies a structured debugging process: reproduce, isolate, diagnose, fix, verify. Do not use for code that has not been written yet."
---

# Debug

Diagnose and resolve bugs through a systematic, evidence-based process.

## Activation

Use this skill when:
- A test is failing and you need to find the root cause
- An error or unexpected behavior is occurring in running code
- A feature worked previously and now does not
- You need to diagnose a performance problem or crash

Do not use this skill when:
- The code has not been written yet
- You are adding new features — use `skillmark-execute`
- You are reviewing code quality — use `skillmark-inspect`

## Inputs and Context

**Required:**
- A description of the incorrect behavior — what should happen, what actually happens
- The relevant code and error messages or test failures

**Optional:**
- Steps to reproduce the issue
- Recent changes that might have introduced the bug
- Logs, stack traces, or error output

**Missing information to clarify:**
- Can you reproduce the issue reliably? If not, what are the conditions that trigger it?
- Did this ever work? If so, what changed since it worked?

## Execution Process

1. **Reproduce the issue.** Run the failing test or trigger the error. If you cannot reproduce it, gather more information about the conditions that cause it. A bug you cannot reproduce cannot be fixed.
2. **Isolate the cause.** Narrow down where the problem occurs:
   - Which function, module, or component is producing the wrong output?
   - What input or state triggers the failure?
   - Is the issue in the code, the data, the configuration, or the environment?
3. **Read the relevant code.** Understand what the code is supposed to do at the point of failure. Compare intended behavior with actual behavior.
4. **Identify the root cause.** The symptom is not the cause. "The test fails because the output is wrong" is a symptom. "The function returns early when the input is empty because the null check is inverted" is the root cause.
5. **Implement the fix.** Make the smallest change that addresses the root cause. Do not refactor, add features, or "clean up" code while debugging.
6. **Verify the fix.** Run the failing test or trigger the original scenario. Confirm the issue is resolved.
7. **Check for side effects.** Run the broader test suite to confirm the fix did not break anything else.

## Quality Guardrails

- **Fix the root cause, not the symptom.** If you are tempted to add a workaround, ask whether the underlying issue is being addressed.
- **Make the smallest fix.** A debugging session is not a refactoring session. Do not change unrelated code.
- **Never guess at a fix.** If you do not understand why the bug occurs, investigate further. A fix based on a guess is likely to introduce a new bug.
- **Verify after fixing.** Run the test that was failing. If you cannot run it, state that the fix is unverified.
- **Check for regressions.** A fix that resolves one issue but breaks another is not a fix.
- **Do not suppress errors.** Catching an exception and ignoring it, or returning a default value to hide the problem, is not a fix.
- **Document the cause.** If the bug reveals a subtle issue, note it so future work can avoid the same mistake.

## Verification

A bug is fixed when:

- The original failing test or scenario now passes
- The root cause was identified and addressed (not just worked around)
- The broader test suite still passes
- The fix is minimal and focused

**Failure condition:** If the fix is based on a guess, or if the test suite was not run after the fix, the debugging is incomplete.

## Completion Report

- **Issue** (what was wrong, what was expected)
- **Root cause** (specific, not just the symptom)
- **Fix** (what was changed and why)
- **Verification** (test that was run, result)
- **Regression check** (broader test suite result)
- **Notes** (if the bug reveals a pattern to avoid)

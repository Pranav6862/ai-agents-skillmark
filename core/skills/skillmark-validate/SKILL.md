---
name: skillmark-validate
description: Test functionality and edge cases after implementation. Use when code has been written and needs verification against acceptance criteria. Defines actual test scenarios, runs them, and reports results honestly. Do not use for code that has not been implemented yet.
---

# Validate

Verify that implemented code works correctly against its acceptance criteria.

## Activation

Use this skill when:
- Code has been implemented and needs verification
- You need to confirm that acceptance criteria are met
- You need to test edge cases and failure scenarios
- A change is ready for review but needs functional verification first

Do not use this skill when:
- The code has not been written yet — go back to execute
- You are reviewing code quality or security — use `skillmark-inspect`

## Inputs and Context

**Required:**
- The implemented code
- The acceptance criteria for the change

**Optional:**
- Existing test suite and test framework
- Known edge cases or failure scenarios
- Integration points that need testing

**Missing information to clarify:**
- What is the test environment? (local, CI, specific platform)
- Are there integration points with external systems that need testing?

## Execution Process

1. **Review the acceptance criteria.** Each criterion should map to a test scenario. If a criterion cannot be tested, flag it.
2. **Write or identify tests** for each acceptance criterion:
   - **Normal case**: the expected, common input or flow
   - **Edge case**: boundary values, empty input, maximum size, unexpected but valid input
   - **Failure case**: invalid input, missing dependencies, error conditions
3. **Run the tests.** Execute the actual test suite — do not describe what the tests would do.
4. **Test integration points.** If the change interacts with other components, verify the interaction works end-to-end.
5. **Test the negative path.** Confirm that invalid inputs produce appropriate errors, not silent failures.
6. **Report results honestly:**
   - Tests that passed (with the count)
   - Tests that failed (with the failure reason)
   - Tests that were not run (with the reason)

## Quality Guardrails

- **Never claim tests were performed when they were not.** If you cannot run the test suite, say "tests not run" and explain why.
- **Define actual verification criteria.** "It works" is not a test. "Given input X, the function returns Y" is a test.
- **Test the failure path.** A feature that works with valid input but crashes on invalid input is incomplete.
- **Distinguish between verified and assumed results.** If a test passes, that is verified. If you believe something works based on reading the code, that is an assumption.
- **Do not skip edge cases.** Empty input, boundary values, and error conditions are where bugs live.
- **If a test fails, do not hide it.** Report the failure, diagnose the cause, and either fix the code or document why the failure is acceptable.

## Verification

A change is validated when:

- Every acceptance criterion has a corresponding test that was actually run
- All tests pass (or failures are explained and documented)
- Edge cases and failure scenarios have been tested
- Test results are reported with specific counts

**Failure condition:** If any acceptance criterion lacks a test, or if tests were not run and you are reporting success, the validation is incomplete. State what was and was not verified.

## Completion Report

- **Acceptance criteria** (each with test status: pass / fail / not tested)
- **Tests run** (count)
- **Tests passed** (count)
- **Tests failed** (count and reasons)
- **Edge cases tested** (list)
- **Tests not run** (if any, with reason)
- **Verification status**: fully verified / partially verified / not verified

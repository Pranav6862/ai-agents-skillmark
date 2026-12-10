---
name: skillmark-testing
description: Design and write effective tests for code. Use when implementing features that need automated verification or when existing tests are insufficient. Defines test strategies, writes tests with real verification criteria, and ensures tests test behavior rather than implementation. Do not use for running existing tests — use skillmark-validate for that.
---

# Testing

Design and write tests that verify behavior, not implementation.

## Activation

Use this skill when:
- Implementing a feature that needs automated verification
- Existing tests are missing, insufficient, or only testing implementation details
- You need to define a test strategy for a new module or component
- A bug was found and you need to add a regression test

Do not use this skill when:
- You just need to run existing tests — use `skillmark-validate`
- You are debugging a failing test — use `skillmark-debug`

## Inputs and Context

**Required:**
- The code to test
- A description of the expected behavior (acceptance criteria or requirements)

**Optional:**
- Existing test suite and test framework conventions
- Integration points that need testing
- Known edge cases or failure scenarios

**Missing information to clarify:**
- What test framework is used in this project?
- Are there integration tests, end-to-end tests, or only unit tests?

## Execution Process

1. **Identify what to test.** Map each acceptance criterion or behavior to a test case. Behavior is what the code does from the outside — not how it does it internally.
2. **Choose the right test level:**
   - **Unit test**: a single function or module in isolation
   - **Integration test**: how multiple components work together
   - **End-to-end test**: the full user-facing flow
   Use the lowest level that adequately verifies the behavior.
3. **Write tests for each scenario:**
   - **Normal case**: the expected input produces the expected output
   - **Edge case**: boundary values, empty input, maximum size, unexpected but valid input
   - **Failure case**: invalid input produces a clear, appropriate error
4. **Test behavior, not implementation.** A test that breaks when you refactor internals is testing implementation, not behavior. Tests should verify what the code does, not how it does it.
5. **Make tests independent.** Each test should set up its own state and not depend on the order of test execution or on other tests.
6. **Name tests descriptively.** "test that returns the correct value for input X" is clear. "test1" is not.
7. **Run the tests.** Confirm they pass. If a test fails, either the test is wrong or the code is wrong — diagnose before adjusting.

## Quality Guardrails

- **Test behavior, not implementation.** If a test breaks when you rename a private variable, it is testing implementation details.
- **Every test must have a real assertion.** A test that runs without checking anything is not a test.
- **Test the failure path.** What happens with invalid input? Empty input? Unexpected input? A feature that only works with happy-path input is incomplete.
- **Do not write tests to make coverage numbers go up.** A test that just calls a function and checks it does not crash is not valuable.
- **Do not mock everything.** If a test requires mocking everything, the code is too coupled. Mock at boundaries (network, filesystem, time) — not internal components.
- **Tests should be fast and deterministic.** If a test is slow or flaky, it will be skipped or ignored.
- **Never claim tests pass without running them.** If you cannot run the test suite, say so.

## Verification

A test suite is well-designed when:

- Each acceptance criterion has at least one test
- Tests cover normal, edge, and failure cases
- Tests verify behavior (not implementation)
- Tests are independent and deterministic
- All tests pass when run

**Failure condition:** If any acceptance criterion lacks a test, or if tests verify implementation details rather than behavior, the testing is incomplete.

## Completion Report

- **Tests added** (count, with descriptions)
- **Coverage by scenario** (normal, edge, failure)
- **Test level** (unit, integration, end-to-end)
- **Test results** (passed / failed / not run)
- **Gaps** (acceptance criteria without tests, if any)

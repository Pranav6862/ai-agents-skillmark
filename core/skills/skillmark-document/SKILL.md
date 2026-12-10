---
name: skillmark-document
description: Write clear, useful documentation for code and features. Use when a feature is complete and needs user or developer documentation. Produces documentation that explains what the code does, how to use it, and how to maintain it. Do not use for delivery summaries — use skillmark-deliver for that.
---

# Document

Write documentation that helps users and maintainers understand the code.

## Activation

Use this skill when:
- A feature is complete and needs user documentation
- Code needs developer documentation (architecture, setup, contribution guide)
- Existing documentation is missing, outdated, or unclear
- A public API or interface needs documentation

Do not use this skill when:
- The feature is not yet complete — finish implementation first
- You need a delivery summary — use `skillmark-deliver`

## Inputs and Context

**Required:**
- The completed code or feature
- Knowledge of who the audience is (users, developers, contributors)

**Optional:**
- Existing documentation to update
- README or project conventions
- Known questions or common issues

**Missing information to clarify:**
- Who is the audience? (end users, developers, contributors)
- What is the scope of the documentation? (quick start, full reference, internal docs)

## Execution Process

1. **Identify the audience.** Documentation for end users differs from documentation for developers. Write for the person who will read it.
2. **Start with the essentials.** What does this feature do? How do you use it in 30 seconds? Put this first.
3. **Provide a quick start.** The minimal example that gets someone using the feature immediately. No preamble, no theory.
4. **Explain the full usage.** For each capability, show:
   - What it does
   - How to call it or trigger it
   - What arguments or inputs it accepts
   - What it returns or produces
5. **Document edge cases and limitations.** What happens with invalid input? What are the known constraints?
6. **Include examples.** Real, runnable examples. Not pseudocode or abstract descriptions.
7. **Document the "why" for non-obvious decisions.** If a design choice is unusual, explain the reasoning so future maintainers do not "fix" it incorrectly.
8. **Keep it accurate.** Documentation must match the actual code. If the code changes, the documentation must change.

## Quality Guardrails

- **Write for the reader, not for the code.** Documentation is for humans, not a changelog of what the code does.
- **Do not document what the code already says.** If a well-named function with a clear signature is self-explanatory, do not add a redundant paragraph.
- **Include runnable examples.** Examples that are not runnable are not helpful.
- **Be precise.** "Pass the data" is vague. "Pass a JSON object with `name` (string) and `count` (number)" is precise.
- **Do not fabricate features.** Document only what the code actually does.
- **Keep examples minimal.** A 10-line example that demonstrates the key use case is better than a 100-line example that covers everything.
- **Update, don't duplicate.** If documentation exists, update it. Do not create a second copy that will drift.

## Verification

Documentation is complete when:

- The audience is identified and the tone matches
- A quick start gets a user started in under a minute
- Full usage is documented with examples
- Edge cases and limitations are documented
- Examples are accurate and runnable
- Documentation matches the actual code

**Failure condition:** If documentation describes features that do not exist, or if examples do not run, it is misleading and must be corrected.

## Completion Report

- **Audience** (who the documentation is for)
- **Documentation created** (files and what they cover)
- **Quick start** (included, with example)
- **Full usage** (covered, with examples)
- **Edge cases and limitations** (documented)
- **Accuracy check** (verified against actual code)

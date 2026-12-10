---
name: skillmark-security
description: Audit code for security vulnerabilities and risky patterns. Use when code handles user input, authentication, data access, or sensitive information. Identifies injection risks, exposed secrets, insecure configurations, and missing validation. Do not use for general code review — use skillmark-review for that.
---

# Security

Audit code for security vulnerabilities and risky patterns.

## Activation

Use this skill when:
- Code handles user input, file uploads, or external data
- Code deals with authentication, authorization, or sessions
- Code accesses databases, files, or network resources
- Code handles credentials, tokens, or sensitive data
- You need to audit code for security issues before deployment

Do not use this skill when:
- The code does not handle user input or sensitive data
- You need a general code quality review — use `skillmark-review`

## Inputs and Context

**Required:**
- The code to audit
- Understanding of what data the code handles and where it comes from

**Optional:**
- Security requirements or compliance constraints
- Deployment environment details
- Existing security practices in the codebase

**Missing information to clarify:**
- Is this code deployed to a public-facing environment?
- What data does this code handle — is it user-provided, trusted, or sensitive?

## Execution Process

1. **Identify the data flow.** What inputs enter this code? Where do they come from? Where do they go? Trace data from its source to its destination.
2. **Check for input validation:**
   - Are all external inputs validated before use?
   - Are type, length, format, and range checked?
   - Are invalid inputs rejected with clear errors?
3. **Check for injection risks:**
   - **SQL injection**: Are queries parameterized? Is string concatenation used to build queries?
   - **Command injection**: Are shell commands built from user input? Is input sanitized?
   - **XSS**: Is user input rendered as HTML? Is it escaped or sanitized?
   - **Path traversal**: Are file paths built from user input? Are they constrained?
4. **Check for exposed secrets:**
   - Are credentials, tokens, or API keys hardcoded in the source?
   - Are secrets included in error messages or logs?
   - Are secrets stored in client-accessible locations?
5. **Check for access control:**
   - Are permissions checked before performing sensitive operations?
   - Can a user access resources they should not have access to?
   - Are authentication and authorization properly enforced?
6. **Check for insecure configurations:**
   - Are default credentials used?
   - Are error messages informative to attackers?
   - Are dependencies vulnerable to known issues?
7. **Categorize findings** by severity:
   - **Critical**: exploitable vulnerability (injection, exposed secret, missing access control)
   - **Major**: likely to cause a security issue (missing validation, insecure default)
   - **Minor**: potential hardening (verbose errors, missing security headers)

## Quality Guardrails

- **Never claim a vulnerability exists without evidence.** If you suspect an issue, explain the specific input or scenario that triggers it.
- **Focus on realistic risks.** A theoretical vulnerability that requires an unrealistic scenario is not a critical finding.
- **Do not fabricate security issues.** If the code is secure, say so.
- **Distinguish between confirmed and potential issues.** "This input is used in a SQL query via string concatenation — this is vulnerable to SQL injection" is confirmed. "This might be vulnerable if..." is potential.
- **Do not modify security-sensitive code** without explicit user approval. Security audits should report findings, not fix them silently.
- **Check dependencies.** Known vulnerable dependencies are a real risk. Document them.
- **Protect credentials.** Never include actual secrets in examples, test code, or documentation. Use placeholders.

## Verification

A security audit is complete when:

- Data flow has been traced from source to destination
- Input validation has been checked
- Injection risks have been assessed for each data sink
- Secrets exposure has been checked
- Access control has been verified
- Findings are categorized by severity with specific evidence

**Failure condition:** If the audit only checks one category (e.g., only injection, ignoring secrets), it is incomplete.

## Completion Report

- **Audit scope** (what was reviewed)
- **Findings by severity**:
  - Critical (count, details, exploit scenario)
  - Major (count, details)
  - Minor (count, details)
- **Data flow summary** (inputs traced, sinks identified)
- **Recommendation**: secure / secure with changes / not ready

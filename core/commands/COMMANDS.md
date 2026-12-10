# Skillmark Core Commands

Skillmark Core provides a set of slash commands that map to core skills.
Each command represents a meaningful developer action. Commands can be used
individually — they do not require running previous commands in order.

## Commands

### `/skillmark discover`

**Purpose:** Understand a problem before making changes.

**Invokes:** `skillmark-discover`

**Required inputs:**
- A problem description, feature request, or bug report

**Optional inputs:**
- Relevant existing code, documentation, or specs
- User feedback or error reports

**Expected output:** A requirements brief with problem statement, primary
user, testable success criteria, constraints, and open questions.

**Dependencies:** None. Can be used at any time.

**Missing context:** If the problem description is too vague to produce
testable success criteria, the skill asks clarifying questions before
proceeding.

---

### `/skillmark scope`

**Purpose:** Define the boundaries of work — what is included, excluded,
and how success will be measured.

**Invokes:** `skillmark-scope`

**Required inputs:**
- A requirements brief or problem statement

**Optional inputs:**
- Technical constraints
- Dependencies on other teams or systems

**Expected output:** A scope document with inclusions (each with testable
acceptance criteria), exclusions, constraints, and a size estimate.

**Dependencies:** None. Can be used independently, though most effective
after `/skillmark discover`.

**Missing context:** If a scope item lacks a testable acceptance criterion,
the skill flags it for clarification.

---

### `/skillmark design`

**Purpose:** Plan the technical approach before writing code.

**Invokes:** `skillmark-design`

**Required inputs:**
- A scoped change with acceptance criteria

**Optional inputs:**
- Existing codebase context
- Architecture documentation
- Known constraints

**Expected output:** An implementation plan with components, interfaces,
data flow, key decisions, and a task breakdown.

**Dependencies:** None. Can be used independently, though most effective
after `/skillmark scope`.

**Missing context:** If the existing codebase has not been inspected, the
skill instructs you to read the relevant code before designing.

---

### `/skillmark execute`

**Purpose:** Implement a planned task with small, focused changes.

**Invokes:** `skillmark-execute`

**Required inputs:**
- A specific task to implement with acceptance criteria

**Optional inputs:**
- A design document or task breakdown
- Existing tests

**Expected output:** Implemented code with tests, a list of files changed,
and verification of acceptance criteria.

**Dependencies:** None. Can be used independently for well-scoped tasks.

**Missing context:** If the task is not well-defined, the skill asks for
clarification or recommends using `/skillmark scope` first.

---

### `/skillmark validate`

**Purpose:** Verify that implemented code works against acceptance criteria.

**Invokes:** `skillmark-validate`

**Required inputs:**
- The implemented code
- Acceptance criteria

**Optional inputs:**
- Existing test suite
- Known edge cases

**Expected output:** Test results (passed/failed/not run), edge case
coverage, and an honest verification status.

**Dependencies:** None. Can be used independently, though most effective
after `/skillmark execute`.

**Missing context:** If acceptance criteria are not defined, the skill
asks for them or recommends using `/skillmark scope` first.

---

### `/skillmark review`

**Purpose:** Review code for correctness, clarity, and maintainability.

**Invokes:** `skillmark-review`

**Required inputs:**
- The code or diff to review
- The intent of the change

**Optional inputs:**
- Acceptance criteria
- Codebase conventions

**Expected output:** Findings categorized by severity (blocking, should
fix, optional) with a recommendation to approve, approve with changes, or
request changes.

**Dependencies:** None. Can be used independently.

**Missing context:** If the intent of the change is unclear, the skill
asks for clarification before reviewing.

---

### `/skillmark deliver`

**Purpose:** Prepare a delivery summary for completed work.

**Invokes:** `skillmark-deliver`

**Required inputs:**
- The completed implementation
- Validation results
- Review findings

**Optional inputs:**
- Known limitations
- Deployment instructions

**Expected output:** A delivery summary with changes, testing summary,
limitations, and remaining actions.

**Dependencies:** None. Can be used independently, though most effective
after `/skillmark validate` and `/skillmark review`.

**Missing context:** If testing results are not available, the skill
reports what was not verified rather than assuming success.

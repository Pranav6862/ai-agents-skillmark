---
name: skillmark-performance
description: Analyze and improve code performance. Use when code is slow, uses excessive resources, or needs performance verification. Measures actual performance, identifies bottlenecks, and suggests targeted improvements. Do not use for code that has not been implemented — use skillmark-execute first.
---

# Performance

Analyze and improve code performance through measurement, not assumption.

## Activation

Use this skill when:
- Code is running slowly and you need to find the bottleneck
- A feature needs to meet performance requirements (response time, memory, throughput)
- You are about to optimize code and need to measure before and after
- A change introduces performance concerns

Do not use this skill when:
- The code has not been implemented yet
- The code is fast enough and no performance issue exists — do not optimize prematurely

## Inputs and Context

**Required:**
- The code to analyze
- A definition of what "fast enough" means (performance requirement or target)

**Optional:**
- Performance measurements (timings, memory usage, profiling data)
- Load or usage patterns
- Existing performance baselines

**Missing information to clarify:**
- What is the performance target? (e.g., "response under 200ms")
- Is the bottleneck in the code, the database, the network, or the environment?

## Execution Process

1. **Define the performance target.** What is "fast enough"? Is it a response time, throughput, memory limit, or something else? Without a target, optimization is guesswork.
2. **Measure before optimizing.** Run the code and measure actual performance. Use the appropriate tools:
   - Timing: how long does the operation take?
   - Memory: how much memory does it use?
   - Profiling: where is time spent?
   - Load testing: how does it behave under expected load?
3. **Identify the bottleneck.** The 80/20 rule applies: most time is spent in a small portion of the code. Find that portion. Do not optimize code that is not the bottleneck.
4. **Analyze the root cause:**
   - Is the bottleneck in the algorithm (O(n²) where O(n) is needed)?
   - Is it in database queries (N+1 queries, missing indexes)?
   - Is it in I/O (network calls, file reads)?
   - Is it in memory (excessive allocations, retaining data)?
5. **Implement targeted improvements:**
   - Optimize only the identified bottleneck
   - Make the smallest change that improves performance
   - Measure again to confirm the improvement
6. **Verify the improvement.** Measure after the change. Confirm the target is met.
7. **Check for trade-offs.** Did the optimization increase code complexity, reduce readability, or introduce new dependencies? Is the trade-off worth it?

## Quality Guardrails

- **Measure before optimizing.** Never optimize code based on a guess. "This looks slow" is not evidence — measure first.
- **Optimize the bottleneck, not the code.** Making non-bottleneck code faster does not improve overall performance.
- **Do not over-optimize.** If the code meets the performance target, stop. Premature optimization adds complexity without benefit.
- **Distinguish between measured and assumed improvements.** "The operation now takes 15ms (was 120ms)" is measured. "This should be faster now" is an assumption.
- **Consider the trade-off.** A 2x speedup that makes the code 3x more complex may not be worth it. Evaluate the cost.
- **Do not introduce new dependencies for performance.** If the bottleneck can be addressed with existing tools, use them.
- **Profile, don't guess.** If you cannot measure, say so. Optimization without measurement is guesswork.

## Verification

A performance improvement is verified when:

- The performance target is defined
- Before and after measurements are taken
- The bottleneck was identified before optimization
- The improvement is measured, not assumed
- Trade-offs are evaluated

**Failure condition:** If optimization was done without measurement, or if the target was not met, the performance work is incomplete or unsuccessful.

## Completion Report

- **Performance target** (what was required)
- **Before measurement** (actual numbers)
- **Bottleneck identified** (where and why)
- **Optimization** (what was changed)
- **After measurement** (actual numbers)
- **Target met** (yes / no / partially)
- **Trade-offs** (complexity, readability changes)

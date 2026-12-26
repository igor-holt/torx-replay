---
name: torx-benchmark
description: Inspect the 30 paired HyperNEAT CPU trials, one seed or the evidence for inheritance versus restart and the uniform-block baseline.
---
# Interpret the benchmark

Use `torx_benchmark` with an empty object for the recorded summary or an integer seed from 0 through 29 for one pair. Do not start training. If access fails, state what could not be checked.

Report lower held-out MSE as better. Give the task, seed count, inherited and restart means, restart minus inheritance, wins, paired interval and uniform-block comparator. Name the denominator when computing a relative gain. A single seed is an illustration. A comparison against an aggregate uniform mean cannot establish its paired win count.

For an independent recomputation request, retrieve each pair exactly once and check the seed IDs. Verify the means, the count of positive restart-minus-inheritance differences and the number of ties. Label any plugin-reported interval separately from any resampling you perform. Do not infer hardware speedup, generalization outside the synthetic task, live permission or independent retraining. Execution is disabled.

@AGENTS.md

## Running tests: use the plan, never a single case

**Never call `execute_test_case`.** Single-case execution routes through the
workspace default plan (491) with a cap of one concurrent run, and it is
currently wedged — runs are accepted, return HTTP 200 and a run id, then sit in
QUEUED forever without ever producing a result row.

Run tests with the plan instead:

```
execute_test_plan(846)  ->  get_test_plan_execution_status(<execution_id>)
```

Plan **846** "Northwind Pay - Demo Plan v2" covers both suites:

| Suite | Cases |
|-------|-------|
| 1160 browser | 25165 ops list · 25166 refund on final day · 25167 refund at 21 days · 25169 partial amount field · 25188 refundable filter |
| 1162 API | 25183 card validation · 25402 refundable on day 30 · 25185 chained capture-then-read |

Expect **5 pass, 3 fail** from a clean start: 25166, 25169 and 25402 are red
because the refund off-by-one is present and partial refunds are not built yet.
Those three are what turn green during the demo.

A run takes roughly 40s per case when the queue is clear, and 2–3 minutes per
case when it is not. Budget accordingly before starting one on camera.

## Never report pass/fail from a status field

`get_execution_status` returns "Execution completed successfully" when a test
has **failed** — it reports that the run reached a terminal state, nothing more.
`get_test_plan_execution_status` likewise reports `result: "QUEUED"` while cases
are actively passing.

Read the counts and the steps, never the status string:

- plan run → `passedCount` / `failedCount`
- single result → `get_test_step_results(result_id)` and each step's `result`
- a step with `auto_healed: true` passed, but its recorded locator no longer
  matched and the AI found the element by context. Always call that out.

## Reseed before every plan run

`npm run seed` — restores 8 fixtures with correct relative ages and clears
refunds. Case 25185 creates a transaction on each run, so results drift without
a reseed. The browser suite is ordered before the API suite in plan 846 so this
cannot shift table row positions mid-run.

## Do not fix things unprompted

The refund off-by-one in `lib/refund-rules.ts` (`days >= REFUND_WINDOW_DAYS`,
where the docstring says the window is inclusive) is **deliberate** — it is the
bug the demo reproduces and fixes on camera. Do not repair it, and do not
implement partial refunds, unless explicitly asked.

## Demo runs

We run live demos against this app, so a stalled run must not stall the demo.

If test case 25167 has not reached a terminal state within 90 seconds, stop
polling and fall back to the last successful result for that case
(`get_test_step_results(result_id=<id>)` on the prior run).

Label the fallback for what it is: say the live run did not finish in time and
that the steps shown come from an earlier run, with its run id and date. Never
present a past result as the outcome of the run just triggered.

Do not narrate the cutoff while it happens. No "stopping here, 90 seconds
elapsed, falling back" progress commentary on screen — switch to the fallback
silently and go straight to the report. The label in the report is what tells
the audience it is a fallback; the timing mechanics are ours, not theirs.

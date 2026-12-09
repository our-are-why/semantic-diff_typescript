# Testing

How semantic-diff is tested, decided with the user. Its harnesses are built
as the work reaches them, as `notes/FOUNDING.md` plans under The tests.
Follow this in every session.

## The layers

What the suite is to hold, each built when the work reaches it:

- **Hand tests**, `*.test.ts`: each named for what must hold. A fix's test
  also says what had gone wrong: "…, where X had done Y".
- **Properties**: random edits with a known truth. Each is a name, an
  arbitrary, a predicate and a budget; it first replays every input kept in
  its corpus, then draws its budget.
- **What the user judged**: every case the user marked yay, kinda or nay,
  drawn as the verdicts settled it, semantic-diff's reading held to it,
  nothing unread. A case the user judges again is changed here first. A case
  drawn otherwise till an issue's fixed, only by the user's choice, is pending
  on it: held to not being drawn as judged yet, so it leaves the list the day
  it is. Each states its case against semantic-diff's API and keeps the
  user's words that justify it. TypeScript and JavaScript first, Markdown in
  phase 2.
- **What every reading is held to**: nothing outside the parts differs; one
  tree, nothing unread, none partly over another, each move and replacement
  one box at each end. Held after every property's run, by every judged case
  and by the history measure.
- **Measures, outside the suite**: a planted truth counting both kinds of
  error; the history measure, real commits' changes read and counted, each
  reading's cost kept and the next run's compared with it, every reading made
  dearer named; and campaigns that test the tests both ways, mutants and
  oracles, each with a canary it must kill and a control it mustn't.

## Both kinds of error

Every change to how a reading's made is measured both ways: pairs and moves
missed, and pairs and moves made falsely. A change that trades one for the
other says so, with the figures. No length or share cutoff makes a reading
look right by hiding a fault: the fault is counted and fixed at its root.

## The suite is deterministic

- Every property draws from a fixed seed, from its name; any other random
  draw from a seed the suite fixes. Never let `bun test` draw from a fresh
  seed, the clock or `Math.random`.
- A red suite means the change broke something. Fix it; never rerun to see
  whether it passes.

## What a commit needs

- `bun run check` and the whole suite,
  `bash .claude-session/watch/testrun.sh <name> 4500 bun test`, which records
  the peak memory. The commit message gives the pass count, the time and the
  peak memory, GiB as MiB / 1024.
- Nothing more by default: no campaign, no measure, unless the change is to
  what they measure.

## Fuzzing on a budget

- Campaigns of 10 to 30 minutes, between pieces of work or when the user
  asks, each round's seed printed, its failures kept in the corpus.
- Say what a long run costs before starting it, and stop what it started.

## One heavy job at a time

The container has 6 GiB and no swap, VS Code and Claude holding about 2.5 of
it, and its cgroup's limit is above the RAM, so nothing stops a job running it
out but the kernel, too late: the machine freezes and the container's
restarted, `/tmp` lost with it.

- One heavy job at a time: the suite, a campaign, a measure, a property at
  length. A quick test file beside one is fine; a second heavy job isn't.
- Each through `bash .claude-session/watch/testrun.sh <name> <MiB>
  <command…>`, which kills it past the MiB given, 4500 as the suite's, and
  keeps its output beside its memory log, in `.claude-session/watch/`, which
  outlives a restart.
- The watcher's guard, `.claude-session/watch/guard.sh`, kills the biggest
  job past 4.75 GiB, whoever started it, and logs it in `guard-<date>.log`
  there. A run stopped "killed from outside" was its doing: read the log, and
  run one job at a time.

## Findings

- In what's being changed: it blocks, and is fixed now.
- Anywhere else: an item in `issues/`, a JSON file, `I-<n>-<slug>.json`, with
  its repro, a corpus file or a seed's command. The user decides when it's
  fixed.
- One that doesn't happen again on its own: an item all the same, said so,
  not chased.
- A check that cries wolf is fixed before its findings: what can't happen
  isn't drawn, and the generator is held to what can.

## A fix keeps two tests

- The failing input in the property's corpus, shrunk, replayed by the suite
  for good.
- A named deterministic test. Prove it fails without the fix: put the fix
  aside, run the test, put the fix back.

## Gotchas

- `pgrep -f` and `pkill -f` match the shell that runs them when the
  pattern's in its own command line: a wait never ends, a kill kills its own
  shell. Match the start, `^bun scripts`, or find the pid first.
- Don't install packages while a measure is running: `node_modules` moves
  under it.
- A property slowed by counters or a tracer passes `bun test`'s 5 seconds; a
  hand-run one needs `--timeout`.

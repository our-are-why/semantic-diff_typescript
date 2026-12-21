# semantic-diff, for Claude

The rules, read in full each session:

@tests/README.md
@notes/BRANCHES.md
@legacy-archive/target-outline/tools/judge/README.md

What's Claude's alone:

- **Session records**, local, kept out of git by `.git/info/exclude`, in
  `.claude-session/`: `JOURNAL.md`, read its latest day at a session's start
  and keep it current; `SOURCES.md`, where the material this project builds
  on is read from; `memory/`, Claude's memory; `watch/`, the memory watcher
  and its guard, started with the session.

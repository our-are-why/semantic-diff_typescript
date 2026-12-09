# semantic-diff

Two snapshots of a tree in, their semantic difference out: the pairing, the
box tree, the reading.

- **Start here:** `notes/FOUNDING.md`: why, scope, phasing, the tree
  contract, the core, the tests, how we work, and the open decisions.
- **Rules:** `.claude/rules/testing.md` and `.claude/rules/judging.md`. Code
  style is still open (FOUNDING.md, Open decisions): ask before writing the
  first code.
- **Session records**, local, kept out of git by `.git/info/exclude`, in
  `.claude-session/`: `JOURNAL.md`, read its latest day at a session's start
  and keep it current; `SOURCES.md`, where the material this project builds
  on is read from; `memory/`, Claude's memory; `watch/`, the memory watcher
  and guard, and `testrun.sh` for every heavy job.
- **Runs in its own container:** `.environment/scripts/buildContainer.sh`,
  then `startContainer.sh`, code-server on port 8087. The main line is
  `development`, the remote `github`.

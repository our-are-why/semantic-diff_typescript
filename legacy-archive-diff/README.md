# The structural diff, put away

Put away 2026-12-22, for orientation to start from round 0
(`legacy-archive-orientation/`). Two trees in, what's out and in: how it stood, its
cases, its tests and its note. Nothing here is built on; it's read from.

- `structural/`: the differ, and its ninety-two settled cases. The reader's
  tests read their snippets and trees from here.
- `tests/`: still run, on the reader as it is. When the reader's trees change
  so that these no longer hold, they stop being run, not the reader changing.
- `notes/STRUCTURAL.md`: its note, as it was. The reader's half of it goes on
  in `notes/READING.md`.

## Where it had got to

- It draws eighty-seven of the ninety-two. The other five, a line or a
  property moved past others, were judged again in round 15 after it was
  built, each place kept: in the cases as judged since, and held by the tests
  to not being drawn so yet. Two of the tests by hand have a move out and in,
  as it was judged before.
- "Keep every place that can be" draws all ninety-two, the five as judged
  since. It also has everything between a line put in and a line taken out
  rewritten: ten functions, forty changes for two. That's what sent it back.
- Round 14, fourteen frames, was never judged: its first five ask how much in
  common makes two things the same, which is orientation's now.
- Never settled: a change in whitespace alone; two things of different kinds
  trading places.

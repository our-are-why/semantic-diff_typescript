# Judging by rounds

How the user and Claude tune what semantic-diff reads: rounds of concrete
cases, each judged by the user before anything's built.

## A round

- A page, published as an artifact, private to the user: each case in a
  frame of its own, a small real file, TypeScript or JavaScript in phase 1,
  Markdown from phase 2, what changed said in a line.
- **Drawn** where the rule's built: semantic-diff's own reading of the case,
  its boxes outlined round the text they hold, cut to the original text and
  the proposed text, nothing else. **Sketched** where it isn't: drawn
  by hand in the same style, said to be a sketch.
- Each frame says the rule Claude would apply, its prediction written before
  seeing the drawing, and, drawn, whether the drawing matched. Where Claude
  departed from what the user chose, or the reading changed its mind, the
  frame says so, apart from the rest.
- Where readings compete, sketches A, B, C side by side, the user picking
  one beside the verdict.
- The user marks each **yay**, **kinda**, **nay** or **maybe**, with a note,
  and copies the feedback back. Yay: right. Kinda: acceptable, close, could
  be better. Nay: wrong. Maybe: undecided, could go either way; kinda and
  maybe aren't the same.
- A question about how something's drawn goes on such a page, with the
  drawings, never in the question dialog.

## Between rounds

- Verdicts in, Claude states the rules they give back, plainly, each with
  the user's words; where verdicts contradict, it asks with the cases side
  by side, never picks silently.
- Nothing's built mid-round, nor before the round that tests a rule is
  judged: "continue giving me different cases to judge... where each round
  is built on your hopefully improved understanding".
- Mix kinds of file, to pull apart what's universal from what an adapter
  decides: "file kind semantics kind of matter". In phase 1, TypeScript and
  JavaScript, with the prose inside them, comments and strings; Markdown
  joins in phase 2.
- What's to come after a branch, a concept the rounds found, is an item in
  `issues/`, its design in `notes/`, not built.

## Alignment rounds

Rounds aren't only for tuning what's new: now and then one shows the user
what semantic-diff does as it stands, so drift is seen, from the user's: "i
also like judging as both a way to dial in new feature
behaviors... but also maybe as an exposure / alignment mechanism for me
overtime... to make sure drift hasnt happened on different aspects of the
codebase".

- Every aspect semantic-diff gives out: the pairing, the box tree, the
  reading's units and roles, the names renamed.
- Drawn by semantic-diff as it is: some cases judged before, drawn again; some
  new, from what's changed since the last round; a few where the code's
  moved most. Each frame says when it was last judged, if ever, and what's
  changed since.
- Small, a dozen frames, before a branch merges and when the user asks.
- A verdict becomes the aspect's judged case, so the next round, and the
  suite, catch its drift.

## Building

- Every judged case becomes a hand test, the drawing the user chose; a case
  judged again is changed there first.
- Then the rules are built until every case holds and the suite's green; a
  test pinning a drawing the user's since judged otherwise yields to it.
- A round drawn by semantic-diff follows the build, so the user sees the rules
  as built, the departures flagged.

## The tools

None yet. They go in `.claude-session/frames/`, outliving a restart: drawing
a round's cases, a drawing written as markup, ⟪K: … ⟫ round each box, every
judged case checked against the drawing as it stands, and the round pages'
templates; the round pages in `.claude-session/artifacts/`.

# The judge: judging by rounds

How the user and the agent tune what semantic-diff reads: rounds of concrete
cases, each judged by the user, in this tool, before anything's built.

## A round

- A round is `rounds/<n>/round.json` in its target's folder, such as
  `target-outline/diff/`, its author's, judged in the judge, `bun run
  judge`. Each frame is a case: a small real file, TypeScript or JavaScript
  in phase 1, Markdown from phase 2, what changed said in a line. In a
  language's target, a frame is a snippet, each sketch a tree it might be
  read as, with what it proposes of the language's description, templates
  for its variants, bases grouping them and axes of their attributes, and the
  entries it takes out, as a merge takes out the variant gone, drawn as its
  description in place of the language's; the sketch picked, judged
  yay, what it proposes goes into the language's description. In the tree
  diff targets, a frame is two snippets, each sketch the tree each is read
  as, what it proposes and the diffs between the trees; where the sketches
  share their trees, only the diffs are in question. In a tree, each name
  says what it names, declared here, the line its declaration is on, or
  free, where the description, its language's or the sketch's, says what
  declares and what uses; listed under the snippet too, a row a name used.
  The tree diffs are three
  targets, a layer each, each read from both trees and the layer under it:
  the structural, the tree's changes as they are, a node of the same kind in
  the same place kept, the text changed inside it taken out and put in; the
  semantic binary, which things are the same things by what they mean, each
  node still only kept or taken out and put in; and the semantic taxonomic,
  what became what, each change sorted into its kind, replaces, renames,
  retargets, moves, copies, swaps. All three describe the same
  changed text. In a language's
  variants target, such as `target-outline/languages/typescript/variants/`,
  a frame is a snippet and one node in it, each sketch that node's reading:
  its variant, its parts, each a token or a child by the variant it is and
  the text it covers, the child's own parts another frame's, and what it
  proposes of the
  language's description; drawn as its triangle, each element of the
  template over the part that fills it and the text that part covers. Its
  sketch picked, judged yay, what it proposes goes into the language's
  description and the triangle into the variants target's `cases/`. The
  variant rounds build a language's description from its primitives up, its
  trees and tree diffs then drawn again from it.
  In the orientation target, put away in `legacy-archive-orientation/`, a frame is
  two snippets and their trees, each sketch which nodes of the one are still
  here in the other, the rest new or gone, and nothing of how a change is
  shown; its title and description say only what's there before and after,
  never which it is.
- **Drawn** where the rule's built: semantic-diff's own reading of the case,
  its boxes outlined round the text they hold, cut to the original text and
  the proposed text, nothing else. **Sketched** where it isn't: written by
  the round's author in the case format, drawn the same way.
- Where readings compete, sketches A, B, C, the user picking one beside the
  verdict.
- **Judged blind.** A frame shows the case, its sketches and its author's
  case for one, nothing else: no settled case, no past verdict, nothing saying
  whether the case is new or settled and judged again: "im not sure i should
  be able to compare cases while judging.. that can compromise the resutls".
  The author's rule, its prediction, written before seeing the drawing, and
  its notes go in the round file and are never shown in the judge.
- **The author's case.** Every frame argues for a sketch, the picked one
  where there are several, the one there is where there's one: why, a point
  each, and why not, where the author's unsure or the other side's worth
  hearing. Shown on the frame, under its sketches.
- The user marks each **yay**, **kinda**, **nay**, **maybe** or **idk**,
  with a note. Yay: right. Kinda: acceptable, close, could be better. Nay:
  wrong. Maybe: undecided, could go either way; kinda and maybe aren't the
  same. Idk: can't say, the case isn't clear enough to judge; the frame's
  fault, not the user's, so it's reworked.
- The judge writes each verdict to the round's `verdicts.json` as it's
  given; nothing's copied back.
- A question about how something's drawn goes in a round, or on a reconcile
  page, with the drawings, never in the question dialog.

## Between rounds

- Verdicts in, the author reports where its predictions missed. No rules are
  formulated from the verdicts yet, nor conflicts read into them: "dont try
  to formulate the rules that lead to my decisions... we will get to
  that... not yet though".
- **Reconciling.** The author compares the verdicts with the settled cases:
  a settled case judged again and not given yay goes in the round's
  `reconcile.json`, and the judge draws both sides of it, each with its
  verdict and the user's words; the user settles it: the first's right, the
  second's, both, being different situations, or neither, the case leaving
  `cases/` to be drawn again in a later round. The author never picks
  silently.
- **Settling.** Only a yay settles a case: "for a case to exist in cases it
  has to be accepted", "only yay". Each frame judged yay, its sketch the one
  picked, goes into its target's `cases/`, once whatever it's part of is
  reconciled, its file named by a random slug, eight lowercase letters and
  digits, given when the frame's written: "json case file names need to be
  random slugs". Where the user's note says what isn't self-evident, a
  boundary call or an exception, their words go in the case's `note$`;
  otherwise no note. A frame judged kinda, nay, maybe or idk stays out,
  reworked for a later round.
- Rounds are working files, in `.gitignore`; what they settle is kept in
  `cases/`, which is the record.
- Nothing's built mid-round, nor before the round that tests a rule is
  judged: "continue giving me different cases to judge... where each round
  is built on your hopefully improved understanding".
- Mix kinds of file, to pull apart what's universal from what an adapter
  decides: "file kind semantics kind of matter". In phase 1, TypeScript and
  JavaScript, with the prose inside them, comments and strings; Markdown
  joins in phase 2.
- Several subtle variations of a case, each a case of its own, so nothing
  built can lean on one case's exact text: names, the code round it,
  indentation, comments, unrelated literals, TypeScript and JavaScript.
- What's to come after a branch, a concept the rounds found, is an item in
  `issues/`, its design in `notes/`, not built.

## Consistency and drift

- Settled cases are judged again, unmarked, among new ones, as the author sees
  fit: no rule on how many: "dont put any rules on ratios of new and
  established mixed rounds". Later rounds may be almost all settled cases.
- Drift is a settled case judged again and not given yay on its own target.
  It's reconciled like any other disagreement.

## Alignment rounds

Rounds aren't only for tuning what's new: now and then one shows the user
what semantic-diff does as it stands, so drift is seen, from the user's: "i
also like judging as both a way to dial in new feature
behaviors... but also maybe as an exposure / alignment mechanism for me
overtime... to make sure drift hasnt happened on different aspects of the
codebase".

- Every aspect semantic-diff gives out: the pairing, the box tree, the
  reading's units and roles, the names renamed.
- Drawn by semantic-diff as it is: some settled cases, drawn again; some
  new, from what's changed since the last round; a few where the code's
  moved most. Judged blind like any round; when each was last judged, and
  what's changed since, come in the author's report after.
- Small, a dozen frames, before a branch merges and when the user asks.
- A verdict becomes the aspect's settled case, so the next round, and the
  suite, catch its drift.

## Building

- Every settled case becomes a hand test, the drawing the user chose; a case
  judged again is changed there first.
- Then the rules are built until every case holds and the suite's green; a
  test pinning a drawing the user's since judged otherwise yields to it.
- A round drawn by semantic-diff follows the build, so the user sees the rules
  as built; where the drawing departed from a settled case, the author's
  report after the round says so.

## The tools

In `target-outline/tools/`, serving every target listed in
`shared/source/targets.ts`:

- **The judge**, this folder, `bun run judge`, port 3011, also through
  code-server at `/proxy/3011/`: rounds, judging a frame, reconciling. The
  round, verdict, reconcile and resolution formats are in
  `source/Round_Judge.ts`.
- **The gallery**, `bun run gallery`, port 3010: the settled cases,
  searched and filtered.
- **shared/**: the case parser, the snippets and their boxes, the look, the
  server both start from.

A diff case's format is `target-outline/diff/Case_SemanticDiff.ts`; a tree
case's, `target-outline/languages/Case_Tree.ts`; a variant case's,
`target-outline/languages/Case_Variant.ts`. One-off pages and
screenshots are the agent's own, kept out of git.

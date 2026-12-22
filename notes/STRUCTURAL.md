# Snippet to structural diff

A fresh slate, since 2026-12-21: two snippets of TypeScript or JavaScript
in, the structural diff between their trees out, nothing else. The user: "i
want to only focus on snippet to structural diff... i want to put
everything we have in this project more or less and put it in legacy /
archive folder... i just want to tuck it away... and kind of pull-in / copy
what we need from it". Everything from before is in `legacy-archive/`,
untouched: the judge and the gallery still run from there.

## What's here

- `tree/Node.ts`: a node, its kind and its parts in order; brought in
  2026-12-21, the first piece.
- `tree/Part.ts`: a node's parts, the second piece. Tokens are two kinds,
  SYNTAX, its text the language's, fixed or chosen, and CONTENT, its text
  the writer's; the archive's NAME, REFERENCE, LITERAL and WORD folded into
  CONTENT, since each variant always held the same one and nothing read
  them: what the content is, its node's variant says. Holders are SLOT,
  SHARED and ATTRIBUTE, as in the archive.
- `structural/Case_Structural.ts`: a structural case, the third piece. Two
  snippets, TypeScript or JavaScript, their trees, and the diff, REMOVE and
  INSERT only; the archive's other kinds are the semantic taxonomic
  layer's. No record yet for a whitespace-only change. The sixty-two cases
  are still in the archive's token kinds, to be rewritten.
- `tree/Description.ts`: a language's description, the first piece of
  snippet to tree. Variants, fragments, bases and the axes of attributes.
  A template's elements each have a count; the archive's SAYS is CONTENT,
  with no kinds. Nothing in a template is written twice: a fragment, a
  piece of template no node is of, is placed by name among another's own
  elements, with what goes inside it where its OWN spots are, a list round
  its items; or taken, all of its taker then inside it. Fragments place and
  take other fragments, so a core like a signature comes in configurations,
  and wrappers in bundles. A variant's template is its own
  elements, its own$, inside what it takes, its take$, and what its bases
  take. Bases group variants by what they are, a
  tree, each taking fragments for every variant under it. The variants take
  the fragments, not the other way round, so each variant says what it's
  made of. Names, standing, token rules and proposals stay in the archive.
- `tree/templates.ts`: helpers for writing a description, one for each kind
  of element; what they give is the element itself.
- `languages/typescript/TYPESCRIPT__Description_Language.ts`: TypeScript's
  description, the second piece of snippet to tree, reading JavaScript too.
  Seventy-one variants, those the settled cases use, the words of their
  attributes, and those only their slots need; fourteen fragments; eight
  bases, those that take a fragment or that a slot names; six axes. The
  other variants stay in the archive until a case needs them, the other
  bases until something reads them.
- **Each slot says what may fill it**, one or more variants or bases,
  `value` any Expression, `body` a ClassBody, as the archive's
  `VARIANT_BASES.md` designed it. What may is the specification's to say,
  not a round's, as far as the variants here go; a round judges how a thing
  is drawn, which node it is. Syntax only: not whether a name is declared
  or a value is of its type. By their test, all sixty-two cases' trees keep
  to it.
- **Each content token says what its text may be**, a pattern, and the texts
  it's never: a name the specification's, a variable's never a reserved
  word; a number the specification's; a word Unicode's rule for words, and
  two things more, a hyphen joining and `e.g.` one to its last full stop.
- **How tight an expression binds is said slot by slot**: a slot a node
  starts or ends with says whether what fills it binds as tight as the
  node, tighter, or any way, and the base Expression's order says which
  variants bind tighter, the specification's levels. So `a + b * c` has one
  reading, by the description alone. Checked by hand with a throwaway
  reader that knows only the description: of 1.2 million texts of this
  description's operators, the 60,850 TypeScript takes, and of 140,468 of
  every operator the archive has settled, the 107,386, each read one way,
  TypeScript's.
- **A comment is held as TypeScript's compiler has it**, "stick with
  typescript over prettier": after a token on its line, by what holds that
  token; directly above a thing, by the thing; with a blank line under it,
  on its own. Each variant says for itself which comments it holds.
- `tree/expand.ts`: a variant's template written out whole, no fragment,
  take or base left in it, for whatever reads templates. By its test, each
  one expands to the archive's template, so no tree changes.
- `tree/automaton.ts`: a template as steps, what may come next after each of
  its leaves, no group, choice or count left.
- `tree/read.ts`: a snippet read as a tree, by its language's description
  and nothing else, no parser's tree in between: the description made into
  functions once, one for each leaf of each template, composed of small ones,
  and reading is calling them (`BRANCHES.md`). One rule: each part is the
  longest it can be, the first one first. What that alone doesn't decide, a
  slot says in the description: how tight it binds, what it never starts
  with, where on its line it lies, where its text ends; and a `;` where it
  may be left out. By its test, every settled snippet of the variants here,
  187, is read as its settled tree. What the description hasn't isn't read,
  and says how far it got. However long a list is, it's read in a loop; only
  nesting goes deeper, a thousand ( in one another read, three thousand too
  deep.
- `structural/lineUp.ts`: two lists lined up, by what every longest run they
  share needs, rule 3's anchors, in one pass; long lists cost what they
  differ by. One wholly reordered costs the square of its length: a thousand
  items, a third of a second.
- `structural/diff.ts`: the structural diff between two trees, by the rules
  below: a node's parts lined up by what's the same whole, then, between
  those, by kind. By its test, all sixty-two settled cases, read from their
  two snippets' text, are drawn as settled.
- `tree/kept.ts`: a value made once for its key.
- `structural/cases/`: the sixty-two settled structural cases, copied from
  the archive: each two snippets, their trees and the structural diff
  between them.

Everything comes in piece by piece, with the user looking over each: "we
will do that piece by piece with my oversight". What isn't here yet is the
archive's, `legacy-archive/target-outline/languages/` and
`tree-diff/Case_TreeDiff.ts`.

## The path, to build

1. **Snippet to tree:** TypeScript read into our tree, by TypeScript's
   description. Built, for the variants the settled cases use.
2. **Tree to structural diff:** the rules below. Built, but for a change in
   whitespace alone, rule 4, which no record says yet.

## The rules

1. A node of the same kind in the same place is kept.
2. The text that changed inside a kept node is taken out and put in.
3. A node's parts line up as a list:
   - identical parts anchor, in order, but only where every longest run of
     them needs the part: two things trading places anchor neither; a copy
     pairs first with first;
   - between anchors, parts of the same kind pair in order, first with
     first, the same way; each pair kept and compared inside, the rest
     taken out or put in;
   - the same delimiter between two items pairs as itself.

4. Whitespace is never a token. The structural diff works out whitespace
   changes from the tokens' spans: between two tokens kept on both sides,
   the text between them, changed, is a whitespace change there; whitespace
   beside a token taken out or put in is that change's. So no change is
   hidden, trailing whitespace on a line too, between that line's last
   token and the next's first. The user: "cant that be derived / inferred
   from the tree when it matters... shouldnt everythign else show up in the
   tree implicitly". What whitespace means, a Python line's block, is the
   tree's shape: a line indented into a block, a statement moved into it.

Nothing about names, values or meaning. Every settled case agrees with rules
1 to 3; none yet draws a whitespace change.

## What the cases settle, by example

| Change | Structurally |
| --- | --- |
| `10` made `20` | the number kept, its text out and in |
| `log(message)` made `warn(message)`, nothing declared | the callee kept, its text out and in |
| `total` renamed `sum`, with its use | both names kept, their text out and in |
| `save(draft)` made `save(final)`, both declared | the argument kept, its text out and in |
| `log(a)` made `warn(b)` | the call kept, both names respelled |
| a word, a mark, an emoji, a link, code in backticks changed | kept, its text out and in |
| `price + tax` made `tax + price` | each operand kept, respelled |
| two functions, methods, imports, properties trading places | each place's node kept, its inside compared to the tokens |
| `x, y, z` reversed | the middle kept, the ends respelled |
| `twice` made `three times` | `twice` kept as `three`, `times` put in |
| a statement moved into a block | the block kept, the statement out at the top, in inside it |
| a statement written twice | the first kept, the copy put in |
| `const` made `let` | another kind: the declaration out and in whole |

## Open

0. **For the reader:** variants TypeScript has and the description doesn't
   yet, brought from the archive as cases need them; a comment inside an
   expression, `a /* x */ + b`, which no variant holds yet; the compiler,
   in the tests only, saying each snippet is valid code.
   Where a comment may go is the specification's; which node holds it, or
   whether it stands on its own, is judged, and said variant by variant.
   Not decided yet: a comment above an import. Not judged yet: a comment in
   an array, a parameter list or an import's names; a property named by a
   number, or by a string with a space in it; a doc comment, `/** */`.
1. **Which of an item's copies is kept:** first with first, rule 3 as it
   stands, makes `run(); run();` changed to `stop(); run();` a statement put
   in at the top and one taken out at the end, where one name changed. To
   judge: what's the same from the start, and from the end, kept where it is,
   but not by a delimiter alone. Tried, it draws all sixty-two the same.
2. **Another kind, the same shape:** `async` put on a function, `+` made
   `-`, `true` made `false`: out and in whole, rule 1 as it stands, or kept,
   only the word marked. Structural round 11, waiting to be judged, in the
   archive.
3. **Two things of different kinds trading places:** one stretch out and in,
   or each on its own (structural round 10, idk).
4. **Still to survey:** attributes, `export` or `private`; optional parts, a
   return type, a default, a `;`; wrapping, `f(x)` made `f(g(x))`; list
   corners, empty to one, duplicates; comments; empty blocks filled; quotes;
   a branch changing role; changes at several depths.

## Above it, for later

The semantic layers, binary and taxonomic, which things are the same and
what became what: `legacy-archive/notes/TREE_DIFF.md`.

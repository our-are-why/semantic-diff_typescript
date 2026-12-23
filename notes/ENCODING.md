# Encoding

A tree written as a row of numbers, so that two can be compared, and a piece of
one looked for in the other, without going over the trees. Taken up 2026-12-23,
a piece at a time, for the orientation (`ORIENTATION.md`) and whatever's after
it to read. It says what's there. What a difference means is never its to say.

It knows no language: it's given a description (`tree/Description.ts`) and a tree
read by it, and is tested on languages made up for it as well as TypeScript.

## The skeleton

Which nodes there are and how they're nested, nothing of what's written in them.

- A node is its variant's code, the nodes under it, each the same way, and a 0
  at the end of their list. A node and all that's under it is one stretch of the
  row, the same however deep it is: put an `if` round a line and the line's
  stretch is as it was.
- No token has a code, the writer's or the language's. `load(7);`, `load( 7 )`
  and `save(12);` have one skeleton.
- A variant that never has nodes under it has no list, so no 0. Its code says so
  by itself: odd, never; even, a list follows, though it may be empty. How a
  row's nested is read from the row alone, the same way in every language; only
  what a number's called wants the language.
- Two bytes a code, so that a language may have more variants than a byte holds.
- The codes are handed out in the order the description has its variants. They
  hold for two trees read by one description, not for a row kept while the
  description changes.

It's the thing itself, not a hash: every node and how it's nested is read back
from it. The numbers are the data; as text, or as hex, is only how they're shown.

## Its pieces, filed

One encoding, written once, and everything else a view into it: a piece is where
it starts, and the row says where it ends.

To ask whether a piece of one skeleton is anywhere in another, the other's pieces
are filed by their codes, and the one asked about cut out as it's asked. What's
filed by is the piece, the node and all under it, not the way down to it, so it's
found at any depth.

- One entry a node with any under it. A node by itself isn't filed: it'd be found
  nearly everywhere. Asked for, it's said not to be filed, which isn't to say it's
  not there.
- It grows as the code does, which gets longer and not deeper. On the TypeScript
  compiler's own source, by its own parser's trees: 1,000 lines, 98 KB in 0.2 ms;
  16,000, 2.5 MB in 4; 180,000, 26 MB in 47.
- How deep it is is what would cost, a piece having all that's in it. As text a
  piece is a view into the row's and nothing's copied: 20,000 deep is no trouble.
- By its skeleton alone a piece is often one of many. Which it is wants the content.

## The content

What the skeleton leaves open for the writer to decide: names, numbers, a
comment's words. A row of its own beside the skeleton, to be asked with it or
without. About a third of the tokens are content; the rest, but for a few marks,
follow from the skeleton.

- One number for each node that has content of its own, in the skeleton's order.
  The same text has the same number whatever kind of node it's in, and wherever it
  is.
- A text's number is its place in a list of the texts met, the first 1, the next
  2, and the two trees are given one list. So two texts never have one number, and
  the same number is the same text for certain.
- Not a hash. That'd let a tree's row be made without the other's and kept to be
  compared later. But two texts can be made on purpose to have one hash, which
  would hide a change from whoever reviews it; and on 660,000 texts of the
  TypeScript compiler's source it took 49 ms and 5 MB where the list takes 14 and
  2.5. A row made with one list says nothing beside a row made with another.
- The row's as long as the skeleton, place for place: the number where the node's
  code is, 0 where a node has no content of its own and at a list's end. So a piece
  is the same stretch of both, and still nothing's copied. The numbers by
  themselves, with where each piece's begin, would take about as much room and say
  it less plainly.
- Where a node has several contents, or some before a node it holds and some
  after, how they're cut and where they lie is in its number: `ab {c}` and
  `{c} ab` aren't the same.
- Two pieces with one skeleton are gone over in step: of so many nodes with
  content, so many have the same. All of them, and the two are the same but for the
  marks and the layout. How much that says of a piece that has little is for
  whatever reads it.

A piece of one tree is looked for in the other by its skeleton, and that gives
the candidates; content picks between them. On the compiler's source, 4,000 lines
with 6 edits, 1,343 of 9,135 pieces were in one place only by skeleton, 7,189 by
both; 16,000 with 12, 6,083 of 40,296 and 31,918.

Put off: looking for a piece by its content alone, whatever its skeleton. It'd say
that a `let` has all that a `const` had, where the skeletons differ. Nothing that
changed is missed without it, and the row has it: the numbers in a piece, the 0s
left out. A small piece's content is everywhere, and a line and the call that's
all of it have the same.

## What's here


- `encoding/codes.ts`: `codesOf`, a description's codes; `hasList`, what a code
  says by itself; `END`.
- `encoding/skeleton.ts`: `skeletonOf`, a tree's row; `endOf`, where the node that
  starts at a place ends.
- `encoding/pieces.ts`: `filePieces`, a skeleton's pieces filed; `findPiece`, where
  a piece of another is among them.
- `encoding/content.ts`: `contentOf`, a tree's content; `compareContent`, of two
  pieces of one skeleton, how much of it is the same.

To come: the marks the skeleton leaves open, a quote's kind, a last comma, a `;`
or none, a row of their own, once the tree says they're open; how alike two
variants are, from the description; and what differs, and not what's the same
(`WHERE_IT_DIFFERS.md`).

Tried and put off: both sides' pieces in one table, each shape with how many
there are on each side, in place of the proposal's alone.

- It would say what's only on one side, 1 : 0 or 0 : 1, what's once on each, 1 : 1,
  and where a piece is in the original too; one pass over each, nothing gone down
  or compared after, since what holds a piece the other side has none of can't be
  there either.
- 180,000 lines, 101 ms for the 47 of one side.
- The table would be a pair's, not one tree's to be asked of by several.
- 1 : 1 is the only two of a shape, not the same thing.

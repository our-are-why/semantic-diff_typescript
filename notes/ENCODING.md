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
- By its skeleton alone a piece is often one of many. Which it is wants the words.

## What's here


- `encoding/codes.ts`: `codesOf`, a description's codes; `hasList`, what a code
  says by itself; `END`.
- `encoding/skeleton.ts`: `skeletonOf`, a tree's row; `endOf`, where the node that
  starts at a place ends.
- `encoding/pieces.ts`: `filePieces`, a skeleton's pieces filed; `findPiece`, where
  a piece of another is among them.

To come: what's written, the words and the marks, each a row of its own beside
this one; how alike two variants are, from
the description.

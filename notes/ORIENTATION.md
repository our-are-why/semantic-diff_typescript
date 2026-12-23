# Orientation

Two trees, before and after: which part of the one is which of the other. Taken
up again 2026-12-22, a piece at a time, from what was tried before
(`legacy-archive-orientation/`).

It's the one reading of the two texts, the same every time, whatever was really
done to them: "a deterministic interpretation given two trees regardless of
actual history".

What it gives is mappings, one or several parts of before and one or several of
after (`Mapping.ts`), copies being one to many: "pairing might be too narrow of
a word". A part mapped to one in the same place stayed, in another moved, and one
with no mapping is gone or new, or changed.

## In layers, the surest first

After Stanford's multi-pass sieve, which finds what words in a text name the
same thing (Raghunathan and others, 2010; Lee and others, 2013):

- A layer says what it can for certain, or declines, and what it declines is
  the next one's.
- The surest is first. Each builds on what those before it have said.
- A new one goes in without the others changing.

1. **Exact match.** A part exactly the same on both sides, and the only one of
   it on each, with all that's in it, wherever it is now. It can't be said two
   ways. It declines copies, and a word by itself: two such were judged gone and
   new, an argument that turned up in another call.
2. **What stayed.** Two rows of parts side by side, and the cheapest way through
   both: the same is free, a part of a kind with some word the same is gone
   into, a word left out costs one, and of ways as cheap those with the fewest
   gaps. An exact match is one word however big. What every cheapest way meets
   stayed; what they don't agree on is declined, two that traded places. Copies
   side by side, one more than there were, are said together: "direct neighbors
   so we cant distinguish which is the new one".
3. **Copies.** What's left, more than a word, and exactly the same as what's
   still there: new, it's copied from that; gone, a copy went. The one it's a
   copy of isn't changed by it. It declines one that has another left on the
   other side, which may be it, moved.

To come: what changed, one thing where another was; what moved and changed; a
copy changed since.

## What's here

- `orient.ts`: the two sides in, a snippet and its tree each, the mappings out;
  the layers in their order.
- `Mapping.ts`: what's said, and what a layer is.
- `visitTree.ts`: a side gone over once, from the bottom up, post-order: each
  part's variant, its key and how many of the writer's words are in it. A key is
  all that a part is, written out, made of the keys of what's in it:
  `NumericLiteral("7")`. Two parts with one key are exactly the same. Spaces
  aren't in it, nor which slot the part is in; the language's marks are, but are
  never said of by themselves. What each kind of part does is in a map by its
  kind, here and not in `tree/`.
- `matchExact.ts`, `matchStayed.ts`, `matchCopies.ts`: a layer each.
- `compareRows.ts`: the cheapest ways through two rows, only places near one
  looked at; `queue.ts`, what waits to be looked at, the cheapest first.

## Words

A map from a thing to everywhere it is, an **inverted index**; a node known by
what it's made of, **subtree hashing**. The cheapest way through
two rows is a **shortest path**, and what stayed on it a **longest common
sequence**, as in `git diff`. How often a layer's right when it speaks is its **precision**; how much of all there is it says, its **recall**.

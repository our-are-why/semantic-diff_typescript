# Tree diffs, from the description up

How two trees of one language differ, worked out again from what the
description now holds, and judged in rounds from the smallest change up, as
the variants were.

## Why start again

The tree diff's kinds were chosen before the description had variants,
bases and attributes: over a tree where `const` and `let`, `.` and `?.`,
`||` and `??` were chosen tokens of one node, a change between them was a
token's replace. Since then each became a variant of its own, and the kinds
were bent to fit: a change of variant drawn as a rewrap, its unchanged
contents listed as cores, its rule depending on a shared base. The pieces
stopped agreeing with each other. So the diff is built again from the
description, keeping only what was agreed independently of the old kinds.

## What stays true

- **A diff says what happened, mechanically.** Whether a change keeps the
  meaning or only the form is a later reading, not the diff's.
- **One tree shape for every language, the diff made from it.** Nothing in
  the diff names a language's own words.
- **Nothing is hidden.** Every change is in some record; what no record
  covers is the same on both sides.
- **The drawing renders the data.** What's judged is the records; a drawing
  only helps read them, and whatever differs between two sketches is on the
  frame to read.
- **A change lands where it happens.** A change of text on the token, a
  change of place on the node, as agreed for the old kinds; held, and tried
  again in the rounds.

## What a tree gives a diff

A node is a variant and its parts, in order. A part is one of:

- **a token:** syntax, fixed or chosen, or the writer's own text, a name, a
  reference, a literal, a word;
- **a child in a slot,** by the slot's label, the slot one, optional or
  repeated;
- **a shared child,** one node filling two slots, as a shorthand's name;
- **an attribute,** by its axis, its node the option written.

The description says, for each variant, which parts it may have and how
many; for each base, what's built on it and what its members share, slots
and attributes; for each axis, its options.

## What can change

From the smallest:

1. **A token's text:** a name, a literal, a word, the same node, the same
   part.
2. **A chosen token's form:** `"` for `'`, the meaning the same, the text
   not.
3. **An optional part, there or not:** a slot filled or emptied, a return's
   value, a type; an optional token, `;`; an attribute put on or taken off,
   `export`.
4. **An attribute's option:** `public` made `private`.
5. **A repeated slot's items:** one put in, taken out, or put in another
   order, a statement, an argument.
6. **A node's variant:** the node in the same place, of another variant.
   Built on a shared base, they share what the base says, slots and
   attributes; on none, they're mutually exclusive, sharing nothing the
   description names, though children inside may be the same.
7. **A node new or gone:** nothing on the other side it corresponds to.
8. **A node given a parent or losing one:** `x` made `f(x)`, and back.
9. **A node moved:** the same node in another place, another slot, another
   parent, another position among items.
10. **Two nodes trading places, a node copied.**

## A record's scope

A record is scoped to the node that changed. Inside a node whose variant
changed, what made it the other variant drove the change; a change further
in, inside one of its children, is a change of its own. What didn't change
inside isn't recorded.

## Open questions

Each to be answered by a round's frames, not here.

1. **Counterparts.** When is a node in the proposal the same node as one in
   the original: the same variant in the same place, the same content
   anywhere, a variant on the same base? This decides a move against a
   removal and an insertion.
2. **A variant change's record.** One record on the node, the variant on
   each side and the base they share or none, with records inside for what
   drove it; or the node replaced, nothing inside tracked. On no shared
   base, which parts drove it.
3. **An attribute.** Put on or taken off: a record of the attribute part.
   Its option changed: a record of its node replaced, or a change of the
   attribute itself.
4. **A parent given or lost.** `x` made `f(x)`: a wrap of `x`, or `f(...)`
   new with `x` moved into it.
5. **Items.** An item put in a list: which separator comes with it, the
   comma before or after.
6. **A move.** One record with the place it left and the place it took, or
   two.
7. **Which kinds.** Each record kind earns its place in a round, none taken
   from the old set because it was there.

Whitespace has no place in the tree yet, so its changes wait.

## How it's judged

Rounds from the smallest change up, one change a frame: two snippets, their
trees, and the records, written out as data, with the author's case.

1. A token's text.
2. A chosen token's form.
3. An optional token, slot or attribute, there or not.
4. An attribute's option.
5. A repeated slot's item, in, out, reordered.
6. A variant changed on a shared base.
7. A variant changed with none.
8. A node new or gone.
9. A parent given or lost.
10. A move; a swap; a copy.

Then the settled tree diffs come back, drawn again in what's settled, and
judged again.

## Parked meanwhile

- Tree diff round 15, the five issues where a settled diff leaves a change
  of variant unsaid, and the two issues on an argument moved to another
  call.
- Tree diff round 14, unjudged.
- The fifty-five settled tree diffs, carried over, as the description's
  entries were before the variant rounds: kept, drawn as they are, to be
  judged again.
- The old kinds and their drawing keep working until what replaces them is
  settled.

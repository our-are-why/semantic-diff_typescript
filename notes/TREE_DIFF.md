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
9. **A node moved,** the informed layer's since round 21, see below: the same node in another place, another slot, another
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
6. **A move,** the informed layer's since round 21. One record with the place it left and the place it took, or
   two.
7. **Which kinds.** Each record kind earns its place in a round, none taken
   from the old set because it was there.

Whitespace has no place in the tree yet, so its changes wait.

## The records, as sketched

Worked out with the user after rounds 16 to 18, to be tried in the rounds:
mechanical, each record saying what happened to parts of the trees, no
meaning mapped onto them. Replaces split by what they take, tokens or a
node; a pair cuts across both.

```ts
// tokens replaced: both runs take tokens only
interface _TOKEN_REPLACE_ { kind: "TOKEN_REPLACE", run_original: _Run_, run_proposal: _Run_ }

// a node replaced: each run takes one part, a node. Everything inside it is
// replaced too, but what's kept: in place, not listed, or moved, listed
interface _NODE_REPLACE_ {
  kind: "NODE_REPLACE"
  run_original: _Run_
  run_proposal: _Run_
  driver$: Array<_Driver_>   // the granular changes on its own parts that made it the other variant
  moved$: Array<_Moved_>     // kept pieces that went somewhere else inside it
}
interface _Moved_ { run_original: _Run_, run_proposal: _Run_ }
type _Driver_ = _TOKEN_REPLACE_ | _NODE_REPLACE_ | _INSERT_ | _REMOVE_ | _PAIR_

// two replaces that can't happen apart, both of one kind, token or node
interface _PAIR_ { kind: "PAIR", pair: [_Replace_, _Replace_] }
type _Replace_ = _TOKEN_REPLACE_ | _NODE_REPLACE_
```

Inserts and removals as before. A pair of tokens is a string's matched
quotes; a pair of nodes, a JSX tag's name in its opening and closing tags,
once JSX is described.

**Read from the trees, never stored:** what the trees and the description
already say, so a copy can't go stale when a base changes.

```ts
// a node replace's two nodes
type _Variant_Relation_ =
  | { kind: "SAME_VARIANT" }                // only where a piece moved up or down
  | { kind: "SHARED_BASE", base: string }   // the nearest both are built on
  | { kind: "SHARED_AXIS", axis: string }   // two options of one attribute
  | { kind: "NO_BASE" }                     // mutually exclusive

// each moved piece, from its two places, each relative to its node
type _Movement_ =
  | { kind: "DEEPER", level$: number }
  | { kind: "SHALLOWER", level$: number }
  | { kind: "SIDEWAYS" }                    // the same depth, another slot
```

**Every part of a node replace's two nodes is in one of four states:**
driven, listed in driver$; moved, listed in moved$; in place, the same slot
on both sides at the same place among its items, not listed, changes inside
it records of their own; or replaced, neither, the node replace covering it.
Nothing outside the four.

**Kept in place, not listed.** const made let keeps count and 0 where they
were: the trees show it, so nothing repeats it. A piece that moved is
listed, its two places pairing it across the sides, which the trees alone
don't say.

**Open, for the rounds:** what drives a node replace whose two nodes' parts
don't line up, Array.from(x) made [...x], each part a driver or the node
replace covering them; a nesting's new parts, .filter(f) round items,
covered by the node replace or listed; whether a node replace with nothing
kept names its token as a driver, as true made false might.

## Two layers: the facts, and informed by them

After tree diff round 21 the user wondered whether a move is "a downstream
inferrence thing", remove and insert "a safer fallback than accidentally
mislabeling move". Moving moves and copies downstream would have lost the
changes inside a move, and, by the same logic, a node replace's kept pieces
that moved. The user: "maybe what we are really after... are two layers of
diffs... one dumber one that is insert, remove, replace... and then our more
granular informed one on top of that"; "i feel like i need to judge the
coarser diffs to some extent as well... like we need one for coarser
facts... and one for informed from facts... so tree-diff gets split into
those two". Round 22, drawing the settled moves again as taken out and put
in, was pulled.

**The facts,** `target-outline/tree-diff/facts/`: what two trees show,
paired only on facts of the trees, never a score.

- **In place:** the same slot on both sides; in a slot of many items, a
  block's statements, a list's items, the items aligned in order, the
  identical ones anchoring and those between paired by place, with a fixed
  tie-break.
- **Replaced in place:** a token replace; a node replace, what drove it
  read by lining up the two templates; a pair of replaces that can't happen
  apart.
- **Everything else taken out or put in.**
- **Renames and retargets.** A name node is the binding it declares or
  uses, a fact of the trees by the language's scoping. Renamed, the binding
  the same, its names kept and their tokens replaced; a use made to name
  another binding, `wait()` made `log()` where `log` is declared, a node
  replace of it, the same variant. The user: "a rename is a replace token and
  retarget is a replace node". Binding resolution, from the description's
  scoping, is yet to be designed; till then a name changed is a token
  replace, as round 21 settled a parameter renamed.

**The informed,** `target-outline/tree-diff/informed/`: on the facts, pairs
across places, each with the changes inside it, read by diffing its two
pieces with the facts' records.

- **A move:** a piece taken out here and put in there, the same piece.
- **A kept piece that moved,** inside a node replace: deeper, up, sideways;
  a wrap's core stated, never left unsaid.
- **A copy:** a piece put in, identical to one kept, or with changes of its
  own, the changed one almost certainly the copy, the user's thought.
- **A swap:** a pair of moves.

**Every informed record reduces to facts.** It regroups them, never invents
a change nor hides one: a move is a removal and an insert of one piece, and
the changes inside it; a kept piece that moved is part of what a node
replace covers. Where the evidence is thin the informed layer leaves the
facts as they are: round 21's lone string and its argument moved, taken out
and put in.

**Kinds.** The facts: token replace, node replace with its drivers and no
moved$, insert, removal, a pair of replaces; a facts case holding any other
is refused. The informed: every kind, the facts' among them, a node
replace's moved$, move, copy, a pair of moves, and the kinds carried over.

**The cases.** Every case settled before the split was judged as what a
reader sees, so it's the informed target's: the moves and kept pieces of
rounds 18 to 20 stand, and round 21's taken out and put in are the informed
layer leaving the facts as they are. The facts begin with round 22's one
verdict, given before it was pulled: the statement moved into a block,
taken out and put in.

**Open.**

1. **A swap,** never a fact, the user: "i dont want swaps as facts". Facts
   round 1 left the tie-break, one of two pieces kept, unjudgeable: "shit...
   idk... this is a problem". What the facts say of two items trading
   places: both taken out and put in, or each paired by place and changed
   where it stands; for the next round.
2. **The tie-break** among items aligned in order: the earlier in the
   original kept, or another fixed rule.
3. **Groupings,** diffs that are one rewrite, an assignment shortened: the
   informed layer's, or a reading further on.
4. **Checking the reduction:** at the test boundary, each informed case
   against the facts of its two trees, once the facts are built, as a rule;
   till then, a round may show one change in both layers.
5. **The kinds carried over,** replace, wrap, unwrap, rewrap: their facts
   part of their redrawing.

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
10. A move; a swap; a copy: the informed layer's, the facts taking out and putting in.

Each in the layer it's in, the facts first where both read it.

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

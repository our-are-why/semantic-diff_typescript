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

## Three layers: structural, semantic binary, semantic taxonomic

Since 2026-12-21, after structural round 10, the user: "maybe we want two
semantic layers... like one that is just inserts and removals like we were
doing... and then the more refined version... both of which would be
downstream of the structural stuff"; and of a name, "pairing might be to
narrow of a word... think copies for instane... maybe mapping"; then, of
"identity" and "mapping" too, "maybe semantic-binary and then something like
semantic-ontological/on or semantic-taxonomic", taxonomic picked, a change
sorted into its kind, ontological being what things are, the binary
layer's question.

- **Structural,** `tree-diff/structural/`: how the tree changed, kinds,
  places, text, the two rules and the list rule below. Strict: another kind
  in a place taken out and put in whole.
- **Semantic binary,** `tree-diff/semantic-binary/`: which things are the same things, by
  what they mean, still only kept or taken out and put in. A function made
  async is the same function, kept; a name renamed the same binding; two
  things that traded places, each its own. The facts layer's questions,
  names and "established" among them, land here; facts round 8's four kept
  verdicts and the old facts drawings the structural rounds replaced are its
  first material.
- **Semantic taxonomic,** `tree-diff/semantic-taxonomic/`, the semantic
  layer renamed: what became what, each change sorted into its kind, replaces, renames, retargets, moves, copies, one to many, swaps,
  wraps, each with the changes inside it.

Each layer reads both trees and the layer under it; all three describe the
same changed text. Below, the semantic layer is the two semantic layers'
questions under the one name.

## Two layers, renamed: structural and semantic

Since 2026-12-21, after facts round 7 and the talk on its free names: the
facts layer is the **structural** layer, `target-outline/tree-diff/structural/`,
and the informed layer the **semantic**, `target-outline/tree-diff/semantic/`.
The user: "should the intial layer just be red/green mechanical granular
precise ast strucutural changes... without semantic inference.... maybe
layer 1 should be 'mechanical' or 'structural' and layer 2 can be
'semantic'", and of "facts", "it implies 'informed' layer isnt fact based".

- **The structural layer, two rules.** A node of the same kind in the same
  place is kept; the text changed inside a kept node is taken out and put in.
  Nothing about names, values or meaning: no binding, nothing "established"
  elsewhere. A node's parts line up as a list: identical parts anchor, in
  order, but only where every longest run of them needs the part, so two
  trading places anchor neither and a copy pairs first with first; between
  anchors, parts of the same kind pair in order, first with first, by the
  same need, each pair kept and compared inside, the rest taken out or put
  in (structural round 9, twice made three times: twice kept as three, times
  put in; a statement moved into a block, the block kept). A delimiter
  between two items, the same on both sides, pairs as itself. Structural rounds 8 and 9 judged the twenty-three settled cases
  the rules drew otherwise again: every settled structural case now agrees
  with them, two sentences swapped, maybe, being reconciled.
- **The semantic layer** reads both trees and the structural changes and is
  free to group them otherwise: two respelled operands one swap, a respelled
  name a rename or a retarget, a respelled literal a changed value.
- **The contract,** in place of "the informed layer never touches what the
  facts kept": both layers describe the same changed text, grouped
  differently; a semantic record covers text the structural layer has
  changed, no more, no less.

Settled structural cases the two rules draw otherwise, a literal, a word, a
link, code, a retarget, a call whose parts all changed, operands swapped in
their slots, are judged again. Facts round 8, arguing "established", was
withdrawn half judged; its verdicts kept for the semantic layer. Below, the
facts and the informed are these two layers under their old names, and the
old contract.

## Two layers: the facts, and informed by them (the old names)

After tree diff round 21 the user wondered whether a move is "a downstream
inferrence thing", remove and insert "a safer fallback than accidentally
mislabeling move". Moving moves and copies downstream would have lost the
changes inside a move, and a node replace's kept pieces that moved. The user:
"maybe what we are really after... are two layers of diffs... one dumber one
that is insert, remove, replace... and then our more granular informed one
on top of that"; "i feel like i need to judge the coarser diffs to some
extent as well... like we need one for coarser facts... and one for informed
from facts... so tree-diff gets split into those two". Round 22 was pulled.

Facts rounds 1 to 3 settled twenty cases with token and node replaces in
the facts; round 4, testing an item between kept ones paired by place, was
put aside half judged when the user asked: "you know i just wondered if we
should make the coarse layer... only insert and remove", then "the first
layer of diffs are remove and inserts only", and the facts were cleared to
be judged again from round 1: "clear and rejudge".

**The facts,** now `target-outline/tree-diff/structural/`: what's kept and what
isn't. Runs taken out and runs put in, no record saying what became what.

- **Kept,** proposed: a node of the same variant in the same place, a slot
  of a kept parent, or an item aligned in order; identical items anchoring,
  what nothing picks to keep taken out and put in, a delimiter between two
  such items left alone (facts rounds 2 and 3, to be judged again).
- **A node of another variant in its place** is taken out and the other put
  in, whole: `const count = 0` made `let count = 0`, the statement out and
  in, `count` and `0` with it.
- **A node whose own text changed,** a name, a reference, a literal, is
  taken out and put in whole, proposed: whether it's the same name renamed
  or a use made to name another binding is a pairing, the informed layer's.

**The informed,** now `target-outline/tree-diff/semantic/`: on the facts, every
pairing, each with the changes inside it.

- **A token replace,** a removal and an insert at one place, its node the
  same: a rename, a literal changed. The user: "a rename is a replace token
  and retarget is a replace node".
- **A node replace,** a node of another variant in its place, what drove
  it, what it keeps in place, its kept pieces that moved, a wrap's core.
- **A retarget,** a use made to name another binding, a node replace of the
  same variant; which of rename or retarget, binding resolution says, from
  the description, designed in BINDING.md.
- **A move, a copy, a swap,** across places: never facts, the user: "i
  dont want swaps as facts".

**The informed layer never touches what the facts kept.** It pairs what the
facts took out with what they put in, and may read finer inside them, as a
node replace finds `count` and `0` kept inside a declaration the facts took
out whole; but a part the facts kept is never read as moved or replaced. So
what the facts keep must be what no reading can contest, and that's what
their rounds settle first. Where the evidence is thin the informed layer
leaves the facts as they are: round 21's lone string and its argument moved,
taken out and put in.

**The cases.** Every case settled before the split was judged as what a
reader sees, so it's the informed target's: the moves and kept pieces of
rounds 18 to 20 stand, and round 21's taken out and put in are the informed
layer leaving the facts as they are.

**Open.**

1. **What's kept:** a container of the same variant whose contents all
   changed, `log(a)` made `warn(b)`; a name whose text changed, its node
   out and in or kept with its token out and in.
2. **Three items reversed,** any one keepable: none kept, or the middle.
3. **The kinds carried over** in the informed target, replace, wrap, unwrap,
   rewrap, and their redrawing.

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

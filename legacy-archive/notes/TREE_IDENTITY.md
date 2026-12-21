# Identity, on the tree

Which node on one side is which on the other: the pairing every tree diff
record follows from. Concentrated from IDENTITY.md, written before the tree,
its description and the records existed: what of it still holds, what the
description now answers, what the rounds have settled, and what's left for
rounds to decide.

## What identity feeds

A pair is a claim, that y is what x became; equality is only a fact about
content. Given the pairing and the description, the records of
TREE_DIFF.md follow:

| Its slot | Its occupant | Record |
| --- | --- | --- |
| kept | paired, the same | nothing, or changes inside it |
| kept | paired, its text changed | a token replace on its token |
| kept | not paired | a node replace, its kept pieces paired inside it |
| moved | paired | the informed layer's: a move, or a moved piece inside a node replace |
| none on the other side | unpaired | put in, or taken out |

A node replace's drivers, its moved pieces and its scope, the lowest node
holding the change, are all read from the pairing, the trees and the
templates. The pairing is the one thing a rule has to decide.

## What holds

- **Two snapshots, nothing else.** No history of how one became the other.
- **One-to-one.** A node has one partner at most.
- **Deterministic.** The same two trees always pair the same way: robust and
  near deterministic at least, fully deterministic the aim.
- **A wrong move costs most.** Every change is read from the pairing. A
  false pair across places claims a move nobody made, confident and wrong;
  a missed one shows a move as taken out and put in, honest, less
  informative. So the evidence a pair needs scales with what it claims:
  little for a pair in place, much for a move. No cutoffs.
- **Ambiguity is local.** Two `price`s are twins in the file, each alone in
  its parent once the parents pair.
- **Identity informs identity, up, down and sideways.** Paired parents place
  their children; paired children show what their parent is; paired
  siblings place the nodes between and beside them, an unpaired node
  between two paired neighbours likely what's between their partners.
- **Deferring, in reserve.** Leaving a pair undecided, too close to call, is
  an idea kept for a case no robust model can decide, not a requirement.

## What the description now gives

What IDENTITY.md had to guess at, the trees now say.

- **How free each token is,** the evidence its agreement gives: fixed
  syntax, none; chosen syntax, a little; a reference, bounded by the names
  in scope; a name declared, a literal, a word, open, the most.
- **Which names are declared:** a BindingIdentifier declares, an
  IdentifierReference uses, an IdentifierName names a property.
- **What a node is:** its variant; how close two variants are, a shared
  base, one axis's options, or none.
- **Its shape:** its variant and its slots' labels, free text aside, exact
  from the tree.
- **Its place:** its parent, the slot's label, its position among the
  slot's items.

## Settled by the rounds

These are the informed target's, as every case settled before the split is.

- **A name's or a literal's text changed:** its node is the same, its token
  replaced (tree diff round 16). IDENTITY.md's first open question, leaves
  paired across a change of text, settled so for a node holding one token.
- **A node whose variant changed in its slot:** the occupant replaced, the
  node replace; what's kept inside paired, in place or moved (round 18).
- **A unique identical piece elsewhere is the same piece, moved:** deeper,
  `items` into `items.filter(isOpen)`; up, `1` out of `count + 1`;
  sideways, `names` into a spread; into a block, a whole statement (rounds
  18 and 19).
- **Two pieces trading places:** a pair of two moves (round 20).

## Three layers (2026-12-21)

The identity this note is about is now a layer of its own, the semantic
binary, `tree-diff/semantic-binary/`, between the structural and the
semantic taxonomic (TREE_DIFF.md): which things are the same things, each
node kept or taken out and put in. The pairings, moves, copies, swaps, are
the semantic taxonomic layer's, each change sorted into its kind.

## What the structural layer keeps, what the semantic layer pairs

Renamed 2026-12-21 (TREE_DIFF.md): the facts layer is the structural, the
informed the semantic. The structural layer keeps a node of the same kind in
the same place and takes the text changed inside it out and in, nothing
more; the semantic layer reads both trees and may group the structural
changes otherwise, both describing the same changed text. Below, under the
old names and the old contract, "kept" was to be what no reading contests;
the structural layer now keeps by kind and place alone.

## What the facts keep, what the informed layer pairs (the old names)

Tree diffs are two layers, each a target, as TREE_DIFF.md's two layers say.

- **The facts pair nothing; they keep.** A node of the same variant in the
  same place, a slot of a kept parent or an item aligned in order, identical
  items anchoring, is kept; everything else is taken out or put in. Kept is
  a fact of the two trees, never a score, and must be what no reading
  contests.
- **The informed layer pairs:** a removal with an insert at one place, a
  token replace, a node replace, a rename, a retarget by binding
  resolution; across places, moves, copies, swaps, by weighed evidence,
  where the circles, the weights and the margin of the approach below come
  in. Deterministic too, the same two trees always weighed the same way;
  what they give is a judgment that can be wrong, and that an unrelated
  change to the counts can move. Where it's thin, the facts are left as they
  are: round 21's lone string or name in two places taken out and put in,
  "rather safe than sorry".

## The model, proposed

In the order a procedure might take them; the pairing is what they decide
together, not the order.

1. **In place.** Nodes in the same slot, at the same position, their
   parents paired, pair: kept, changed inside, or their token replaced.
   Where the variant differs, the slot's occupant is replaced and only what
   it keeps pairs.
2. **Identical, unique, anywhere,** the informed layer's. An unpaired piece identical to exactly
   one unpaired piece on the other side, its structure and its free text,
   pairs with it: a move. The largest such pieces first, so a statement
   moves whole.
3. **Free content carried over,** the informed layer's. A piece not identical but carrying its
   own free content, a name it declares, a literal, words, is the same
   piece changed: the rule IDENTITY.md proposed, to be tried in rounds.
4. **Order breaks ties.** Identical copies pair first with first, the extra
   one put in or taken out.

## The approach to try

For the informed layer's pairs, moves, copies, kept pieces that moved, and
for any choice the facts leave in place.

The user's circles, from the talks behind IDENTITY.md: a node's circle, what
lies within r steps of it on the tree, up to its ancestors, down to its
descendants, sideways to its siblings; two circles across the sides
compared through the pairs already made, how far they overlap the evidence
for pairing their centres. Twins part at the radius where their circles
first differ: two identical `expect(total).toBe(90);` lines alike up close,
told apart when their circles reach their `it` calls' descriptions. A moved
piece's small circle agrees, its own content; its large one doesn't, its new
surroundings: the what and the where of a pair, read apart.

Established work each part comes from, and how it fits these trees:

| Part | From | Fit |
| --- | --- | --- |
| a circle as a label grown round by round | Weisfeiler–Lehman refinement | adapted: children ordered and slots labelled, so a node's signature holds each neighbour's slot label and place; the sideways step to siblings |
| a circle as a profile of ancestors and children | pq-grams | as it is: ordered, labelled trees, a second view of the same circles |
| how much an agreement weighs | Fellegi–Sunter record linkage | the token kinds give its coincidence rates: fixed syntax none, chosen a little, a name, a literal, a word the most; a disagreement weighs against |
| shape apart from content | truediff's two hashes | exactly: the variant and slot labels one, the free text the other |
| a pair taken only when clearly the best | Lowe's ratio test | as it is: the margin over the runner-up; a thin margin where deferring would come in, if ever needed |
| order among siblings | patience diff | for a slot's items: those unique on both sides anchor the rest |
| the one-to-one choice | the Hungarian method | as it is, kept small by ambiguity being local |
| identical pieces first, then containers | GumTree | its order of work, without its two cutoffs, a least height and a least share |

Tree edit distance, Zhang and Shasha's or APTED, fits least: it has no
moves, and its inserts, deletes and relabels are poorer than the records;
a node replace keeping pieces isn't one of them.

**What goes into a circle.**

- **A node's variant is its colour at the centre, its bases coarser
  colours.** The same variant agrees fully, a shared base partly, the
  nearer the base the more; no base shared agrees nothing at the centre,
  while the rest of the circle still can. `function load() {…}` rewritten
  `const load = () => {…}`, a FunctionDeclaration and a ConstDeclaration
  sharing no base, still pairs on the name it declares and its body.
  Variants and bases are evidence, never a gate: a gate would miss such
  pairs, and would move with every base the description gains.
- **A base's shared slots line children up** across a change of variant: a
  declaration's name, a function's parameters and body.
- **Tokens in, by how free they are.** A node's circle holds the texts of
  its free tokens, weighed by kind; chosen tokens weakly; fixed tokens not
  at all, the variant already saying them.
- **Attributes out.** An axis says who, where or whether, never what:
  `export` put on a function doesn't change the function's colour, a
  method made private is the same method.

**Nodes pair, tokens are compared.** A pair is only ever of nodes. Once two
nodes pair, their tokens line up by their templates, and one differing is a
token replace, as round 16 settled a name's change. A token moving apart
from its node would strain this; none has turned up.

## Open, for rounds

1. **Moved and changed,** the informed layer's: `log(event)` moved into a block and made
   `log(evt)`, the same call moved, its argument changed, or one taken out
   and another put in. Rule 3 says the same; `log` is a reference, bounded,
   weaker than a declared name.
2. **Copies,** the informed layer's: of identical candidates, which is the original, by order and
   place; and what a copy is as a record, the diff target's COPY, one
   original still there and written again, not yet judged in the tree diff
   rounds since the note.
3. **A declared name renamed everywhere,** `price` made `cost`: a rename,
   its names' tokens replaced; a use made to name another binding, a
   retarget, a node replace; binding resolution to decide, from the
   description, designed in BINDING.md. Facts round 3 settled three of each
   with their declarations in view.
4. **A kept slot whose occupant's every part changed,** a block of all new
   statements: the same block or another.
5. **Nodes of fixed tokens only,** `return;`, `break;`, `{}`: paired by
   place alone.
6. **Coincidence,** settled in round 21 as taken out and put in, the informed layer leaving the facts as they are: `"timeout"` taken out of one function and written into
   another, two strings, not one moved.
7. **An argument moved to another call,** settled in round 21: taken out and
   put in, both issues closed.
8. **The framing:** a deterministic procedure in steps, or the cheapest
   story of the change, or the strongest evidence, IDENTITY.md's two.

## How it's judged

Rounds as the tree diff's are: one identity question a frame, drawn as the
records the pairing gives, both ways where it's open. Then measures: planted
edits with a known truth, both kinds of error counted, pairs and moves
missed and made falsely.

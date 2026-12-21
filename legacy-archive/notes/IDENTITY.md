# Identity: the semantics

Written before the tree, its description and the tree diff records existed. TREE_IDENTITY.md concentrates it for the tree: what still holds, what the description answers, what the rounds have settled. Deferring a pair, marked decided below, is an idea held in reserve, not a requirement.

Identity is the core's first stage: which node on one side is which on the other. This note gathers what identity means, before any implementation: what a pair claims, what makes one, and how it goes wrong. The implementation follows from it and is not described here.

Each point is marked **Decided** (with the user), **Proposed** (not yet agreed) or **Open**. Begun 10 December 2026.

## What a pair claims

Equality is a fact about content: two nodes have the same text. Identity is a claim: y is what x became.

- **Decided: two snapshots, nothing else.** There is no history of how one became the other, and none is wanted: "two snapshots no historical context". The author's actual steps don't matter; a pair is justified by what the two snapshots show.
- **Decided: one-to-one.** A node has at most one partner on the other side.
- **Decided: a pair can be deferred.** Besides paired and unpaired, a node can be left undecided, too close to call, as record linkage's possible match is (Related work): "thats really important... we need that". FOUNDING's pairing, a partner or none, gains a third answer; how it shows in what comes out is open.
- **Proposed: a copy is new.** Of several identical candidates, one is the original and the rest are put in. "Copied from" may become a relation of its own later; it isn't identity.
- **Proposed: identity pairs nodes only.** Text inside a leaf is compared, never paired. So the adapter's grain, what it makes a node, decides what can be identified: prose words can be, as the adapter cuts prose into words; a name's parts can't, while a name is one leaf.

## Slots and occupants

**Decided:** both matter: "we care both how a slot changes and where occupants go".

**Proposed:** one pairing gives both. The occupant is the node itself, and the pairing says where each went. The slot is derived: the parent's partner, and the field or position the node fills in it. Nothing records slots separately.

| Slot | Occupant | Reading |
| --- | --- | --- |
| kept | kept | kept, or changed inside |
| kept | new | replaced: the slot changed occupant |
| new | kept | moved: the occupant changed slot |
| none | none | put in, or taken out |

Case 1, `return price * 0.9;` made `return price * 0.8;`: the `right` slot of the paired `*` changed occupant, `0.9` to `0.8`. Whether the two leaves are themselves paired was sketched two ways: A, a leaf whose text changed is the same leaf; B, a leaf persists only as itself. With slots derived, B loses nothing, since the replacement is said by the slot.

**Open, leaning B for leaves:** an atom persists only as itself; a composite persists through changes to its parts.

## Why a wrong pair is costly

Every change the core reports is derived from the pairing: kept, changed, moved, put in, taken out. A pair across two places claims a move. A false pair invents a move nobody made; a missed pair hides one.

The two kinds of error don't cost the same:

| Error | What the reader sees | Harm |
| --- | --- | --- |
| False pair, same place | "changed" instead of "replaced" | mild |
| False pair, across places | a move that never happened | severe: confident and wrong |
| Missed pair, same place | something kept, shown as replaced | noisy |
| Missed pair, across places | a move shown as taken out and put in | honest, but less informative |

**Proposed:** the evidence a pair needs scales with what it claims: little for a pair in place, much for a move. The bar is set by the claim, not by a cutoff; FOUNDING allows no length or share cutoffs.

## What makes a composite the same

This is the real question. It is partly language-dependent, though not only, and the aim is to model the language-specific part out of the core.

Much of a construct's text is required by the grammar. `const a = 1;` and `const b = 2;` share three of their five tokens, `const`, `=` and `;`, and are not the same declaration. Agreement on what the grammar requires says nothing about which construct it is.

### Degrees of freedom

Free and fixed are not a switch. Fixed is mostly fixed, but a slot has degrees of freedom: a type annotation must hold a valid type, a finite set, and some types are built in.

| How free the slot is | Examples | What agreement is worth |
| --- | --- | --- |
| Fixed: one possible text | `function`, `=`, `(` | nothing |
| The grammar's choice: a few texts | `let`, `const`, `var`; `+ - * /`; built-in types `number`, `string`, `boolean` | a little |
| Bounded by the program: what's declared or in scope | a type's name; a use of a variable | depends on how many alternatives there are |
| Open | a declared name; a literal; prose in strings and comments | the most, weighed by rarity |

A declaration takes its name from an open set; a use takes it from the names in scope. Two declarations named `total` agreeing is strong evidence. In case 1, `price` is the only variable, so the `price` in `return price * 0.9` could hardly have been anything else: its agreement is close to no evidence.

### One measure: surprise in the slot

**Proposed:** the evidence an agreement gives is how surprising its text is in its slot. Fixed is the limit, surprise zero. Rarity is the same measure, counted per kind of slot rather than per text: `number` as a type is commonplace, `number` as a variable's name is not; `0` as an index is everywhere, `0.9` as a factor is not.

Where each part comes from, so the core knows no language:

- **The grammar's bounds,** exactly: which positions take one fixed text and which take one of a few. Every tree-sitter grammar records this the same way. The adapter gives it.
- **The program's bounds,** scope and what's built in, are language semantics: the adapter gives them where it knows them.
- **Frequencies** come from the two snapshots themselves, counted per kind of slot.

The core sees, for each leaf, its slot and how bounded the slot is. In a small file, the grammar's bounds carry most of the weight: three lines have too few samples to show that `=` always appears in a declaration, but the grammar says so.

**Implication for the tree contract:** FOUNDING's need 5, fixed as yes or no, becomes what a slot allows: one text, a set the grammar names, a set the program bounds, or open.

### In both directions

- **For a pair:** agreement in a narrow slot is weak evidence. This guards against false pairs.
- **Against a pair:** a change in a narrow slot is a cheap, likely edit, so it is weak evidence against identity. `price: number` made `price: string` shouldn't stop the parameter pairing. This guards against missed pairs.

### A rule to test

**Proposed:**

1. Free content carried over is identity, even where the slot changed: a move.
2. A slot kept with no free content carried over is a replacement, not identity.

| Original | Proposed | The rule says |
| --- | --- | --- |
| `const total = price * 0.9;` | `const total = price * 0.8;` | same, changed inside |
| `const total = price * 0.9;` | `const sum = price * 0.9;` | same, renamed: the value carries over |
| `const total = price * 0.9;` | `let total = price * 0.9;` | same, its kind changed |
| `const total = price * 0.9` | `const total = price * 0.9;` | same, `;` put in |
| `const a = 1;` | `const b = 2;`, in the same place | replaced: only the slot carries over |

A change to a fixed token is still a change, and still boxed: `let` made `const`, a `;` put in. It never makes or breaks a pair.

The rule's limit: a node made only of fixed tokens, `return;`, `break;`, `{}`, has no free content, so its identity can come only from where it is.

## How rarity fails

Rarity measures how surprising an agreement is, not whether two nodes are the same thing. Alone, it fails both ways.

False pairs:

- **Coincidence.** `throw new Error("timeout")` taken out of `load`; a new `retry` puts in `log("timeout")`. `"timeout"` is found once on each side, so rarity pairs them, claiming it moved. One was taken out and another written.
- **Small files.** In three lines nearly everything is unique: `i`, `0` or `true` looks as rare as `applyDiscount`. Rarity counted inside two snapshots can't tell unique here from informative.

Missed pairs:

- **Twins.** `price` twice on each side; `return null;` in two branches. Each copy is weak evidence, so a moved `return null;` reads as taken out and put in.
- **Copies.** A block duplicated makes its tokens common, and the original loses its evidence too: putting something in elsewhere makes what was kept unrecognisable.
- **Renames.** `price` made `cost` everywhere: the rare text itself changed, and rarity has nothing.

## Witnesses

Rarity is one witness, never the verdict. Others, grouped by what they look at:

**What it is**

1. **Rarity:** the surprise of its free content in its slot.
2. **Its parts:** for a composite, how much of the free content inside it pairs. Bottom-up.
3. **Its name:** for a declaration, which the adapter marks; qualified by its parent's identity, so two `constructor`s in two classes don't meet.
4. **Its shape:** its subtree with free text blanked out, `identifier * number`. It sees through renames, but shapes repeat, so a shape needs a rarity of its own.
5. **Consistent substitution:** `price` made `cost` at every site is one rename, not five coincidences. It is a fact about the sites together and needs no language; an adapter can sharpen it with scopes.

**What's around it**

6. **Neighbours:** the text before and after it agrees too. FOUNDING's fingerprint, growing from a word's own text to its neighbours', is this witness.

**Where it is**

7. **Slot:** its parent pairs, and it fills the same field or position. Top-down.
8. **Order:** the pair keeps the relative order of the pairs around it, as a line diff's longest common subsequence does. A pair crossing many others claims a move.

How they cover rarity's failures:

| Failure | Rarity alone | Caught by |
| --- | --- | --- |
| Coincidence (`"timeout"`) | pairs it | neighbours, nothing around it agreeing; slot, `load` isn't `retry`; order |
| Small files | overrates `i`, `0` | neighbours, slot |
| Twins (`price` twice) | can't choose | slot, which parent; order; neighbours |
| Copies | loses the original | order and slot: the copy still in place is the original |
| Renames | blind | consistent substitution, shape, parts, slot |

The witnesses are not all independent. Rarity and neighbours both look at content and fail together: a copied block copies its neighbours with it. Order and slot look only at position, never at content: they are the truly orthogonal pair.

**Proposed: ambiguity is local.** Whether a candidate is ambiguous is judged within its context, not across the whole file. The two `price`s are twins in the file, but each is alone inside its parent, and the parents pair.

**Decided: identity informs identity, up and down the tree.** "some upstream parent can participate in informing some downstream nodes identity and vice versa". An ancestor's pair, at any distance up, is evidence for its descendants' pairs: it settles where they sit, and twins inside it are told apart there. Descendants' pairs, at any depth down, are evidence for their ancestors' pairs: they show what the ancestor is made of. Neither direction comes first. **Open:** how much a pair counts at a distance.

### What and where

The witnesses split into what it is and where it is, and the split is the slot and occupant table again:

| What agrees | Where agrees | It is |
| --- | --- | --- |
| yes | yes | kept |
| yes | no | moved |
| no | yes | replaced |

**Proposed:** identity, of the occupant, is a claim about what. The where witnesses choose among candidates and guard against coincidence, but where alone gives a replacement. A move is exactly where every where witness votes against, which is why a move needs strong evidence of what, rarity, neighbours and parts together, and why it is the riskiest claim.

**Proposed: uniqueness is not evidence.** A match made unique only by the fixed text around it, `( price :` against `return price *`, says where a node is, not what it is. It can tell twins apart once their what agrees; it never makes a pair alone.

## Two ways to make it precise

- **The cheapest story:** identity is the pairing whose story of the change, kept, moved, changed, put in, taken out, costs least. The cost model is the semantics.
- **The strongest evidence:** each pair is more likely than coincidence.

They meet: a cost behaves as a surprise. **Open:** which one this project states its semantics in.

**Proposed: the semantics is order-free.** The pairing is defined by all the evidence at once: the one-to-one choice best supported overall. No witness goes first and fixes what the others may say. An implementation may approximate the choice in passes, but the definition doesn't depend on their order. Both framings above are order-free.

## Open questions

1. **Leaves:** paired across a change of text (A) or never (B). Leaning B.
2. **A renamed parameter,** `price: number` made `cost: number`: nothing free of its own carries over, only where it is and its uses' consistent substitution. If that substitution counts as evidence of what, it is the same parameter renamed; if not, a replacement. Leaning to count it: a rename is a fact about what, spread across the places a name is used.
3. **A composite whose parts all changed in a kept slot,** a block whose every statement is new: the same block or a replacement.
4. **The program's bounds:** estimated from the snapshots first, the distinct texts seen in each kind of slot, with no language; real scope from the adapter where measures show the estimate too coarse. Proposed, not agreed.
5. **Copies:** which of identical candidates is the original.
6. **Nodes of fixed tokens only:** identity from where alone.
7. **The framing:** the cheapest story or the strongest evidence.
8. **Names cut into words:** whether an adapter cuts names into words as it cuts prose, `applyDiscount` into `apply` and `Discount`, so a partial rename has evidence, common parts like `get` and `value` weighed by their surprise. The adapter's question; the core's part is only that what's a node can be identified.
9. **Deferring:** how an undecided pair shows in what comes out, unpaired with its candidates named or a pair marked undecided; and where the undecided middle's bounds come from: from measured error rates, as Fellegi and Sunter set theirs, never tuned to make a reading look right.

## How it's tested

- Both kinds of error, pairs and moves missed and made falsely, measured on planted edits with a known truth and on the user's verdicts.
- Properties the semantics states, each a metamorphic test, built when the work reaches them. Proposed:
  - identical snapshots pair every node in place;
  - putting something in elsewhere never unpairs what was kept;
  - a name renamed consistently everywhere keeps every pair;
  - siblings reordered keep their pairs, read as moves.
- Cases for rounds: rarity's five failures and the declaration table above, each judged before any rule is built.

## Related work

What other fields do with the same problem, and what each maps to here. Cited from memory, not yet checked against the papers.

### Record linkage: the Fellegi–Sunter model

Statistics' model for deciding whether two records are the same person (Fellegi and Sunter, "A Theory for Record Linkage", 1969).

- Each field that agrees adds a weight, log(m/u): m, how often a true match agrees on it; u, how often a non-match agrees by coincidence. u is rarity: agreeing on a rare surname weighs far more than agreeing on a common one.
- A field that disagrees adds a weight against, log((1−m)/(1−u)): evidence in both directions.
- Independent fields add up, as orthogonal witnesses do; fields that aren't independent count twice, as rarity and neighbours do when they fail together.
- Three outcomes, not two: match, non-match, and possible match, too close to call, set aside for a person to review.

Taken: the evidence model, and above all the third outcome: identity defers.

### Graph theory: Weisfeiler–Lehman refinement

Each node starts with its own label; each round, it takes on the labels of its neighbours. After k rounds a node's colour describes everything within k steps of it: its circle at radius k.

- Two nodes of one colour can't be told apart at that radius.
- The round where twins' colours part is the radius where they're told apart. Two identical `expect(total).toBe(90);` lines in two `it` calls part where the calls' descriptions come in.
- Nodes that never part are interchangeable by structure, as two identical functions are. There, structure alone can't decide; other evidence, names or order, must.

Taken: circles on the tree as a precise notion, and a test of when structure alone can't decide.

### Tree similarity: pq-grams

Augsten, Böhlen and Gamper, 2005. A node's profile is its p ancestors up and q consecutive children down; two trees are as similar as their profiles overlap.

Taken: a circle made for trees, what's above and below a node at once, and a measure of how far two overlap.

### Computer vision: Lowe's ratio test

From matching image features (Lowe, SIFT, 2004). A match is accepted only when its best candidate is clearly better than the second best.

Taken: distinctiveness as the margin over the runner-up, in place of found once on each side. It is graded, it guards against false pairs between twins, and a small margin says when a choice is too close to call: where identity defers.

### Tree differencing

Where semantic-diff stands among the tools that diff trees:

| Work | What it does | What it shows us |
| --- | --- | --- |
| Zhang and Shasha, 1989; APTED, Pawlik and Augsten | the optimal tree edit distance | the cheapest story in its pure form, but with no moves; with moves the problem is much harder |
| Chawathe, Rajaraman, Garcia-Molina and Widom, 1996 | edit scripts with moves | an inner node matched by the share of matched leaves inside it: the parts witness |
| GumTree, Falleri and others, 2014 | the common AST diff: identical subtrees first, largest first, then containers by the descendants they share | twins resolved by their parents' likeness, ambiguity as local; but resting on cutoffs, a least subtree height and a least share |
| truediff, Erdweg and others, 2021 | two hashes for every subtree | a structure hash and a literal hash: shape and content apart |
| difftastic, Wilfred Hughes | a structural diff over tree-sitter's trees | the diff as the cheapest path through a graph of positions in both trees |

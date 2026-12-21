# Binding resolution

What each name names, on each side of a change and across the two: the
"later" `Case_Tree.ts` leaves a REFERENCE part's meaning to. Asked for after
tree diff facts round 3 settled renames and retargets apart by it.

## Why it's needed

- **The facts.** Facts round 3: a rename, the binding the same under
  another name, keeps each name's node, its token taken out and put in; a
  retarget, a use made to name another binding, takes the use's node out
  and puts the new one in. Facts round 2: a declared name or a property's
  name renamed keeps its node; a use's name changed with nothing round it
  drew idk, "there isnt enough scope", and a function renamed with its call,
  "it depends if round is being renamed to floor... or replaced with floor".
- **The informed layer.** A rename is a token replace, a retarget a node
  replace of the same variant: "a rename is a replace token and retarget is
  a replace node".
- **Identity.** A name node's identity is the binding it declares or uses
  (TREE_IDENTITY.md).

Telling a rename from a retarget is a fact of the two trees, given each
language's rules for names: resolution, not a judgment.

## What it is

Two steps, both read from the trees and the description.

1. **Resolving, within a side:** each use to the declaration it names, by
   its language's rules; or none, a free name.
2. **Pairing, across the sides:** which binding on one side is which on the
   other.

Then each name whose text changed: its binding paired across the sides, the
same one renamed, kept, its token taken out and put in; otherwise another,
taken out and put in. A name whose text didn't change is kept, whatever it
names now: what it names is the informed layer's to read.

## What the trees already give

- **Token kinds:** NAME, a name declared or a property's name; REFERENCE, a
  name used, a label in `break outer` too.
- **Variants:** BindingIdentifier, IdentifierReference, IdentifierName;
  ShorthandPropertyAssignment, its one node shared as name and value;
  ImportSpecifier's imported and local; TypeReference.
- **Slots by label:** a declaration's name, a function's parameters, a
  block's statements.

What they don't say: which variants declare, into where, which open a
region names are declared into, and which names are kept apart, a type
`Foo` and a value `Foo` in TypeScript.

## In the description

A fifth kind of entry beside variants, bases, axes and tokens, in terms
every language shares: a region, a declaration, a use, a namespace. The
core knows none of scope, variable or function; a language's entries name
its variants and slots, as its templates do.

In the format now, `Variant_Tree.ts`, as below; a sketch proposes them as
it does templates, and they're held together: each of a variant described,
a declaration's slot one its template has, its own region one its variant
opens, a use's namespace one some declaration declares into. TypeScript's
description has none yet: the variant rounds are to judge them.

```ts
interface _Entries_Description_ {
  variant$: Array<_Variant_Description_>
  base$: Array<_Base_Description_>
  axis$: Array<_Axis_Description_>
  token$: Array<_Token_Description_>
  region$: Array<_Region_Description_>
  declaration$: Array<_Declaration_Description_>
  use$: Array<_Use_Description_>
}

// a variant whose nodes open a region: a name declared into it is seen
// anywhere inside it, a nearer region's own declaration of it hiding it
interface _Region_Description_ {
  variant: string
}

// a variant that declares: the slot holding what it declares, every name
// under it of the variants named, into which region, in which namespaces
interface _Declaration_Description_ {
  variant: string
  label: string                // name, parameters, local
  name$: Array<string>         // BindingIdentifier
  into: _Into_Declaration_
  namespace$: Array<string>    // the language's own: VALUE, TYPE, LABEL
}

type _Into_Declaration_ =
  | { kind: "OWN" }                                // the declaring node's own region: a function's parameters
  | { kind: "NEAREST" }                            // the nearest region round it: const, let, a function's name
  | { kind: "NEAREST_OF", region$: Array<string> } // the nearest of these: var, into a function's

// a variant whose nodes use a name, and the namespace it's looked up in
interface _Use_Description_ {
  variant: string
  namespace: string
}
```

TypeScript's, sketched, not its entries:

- **Regions:** SourceFile, Block, each function and arrow, a class, a
  catch clause, a `for` with its declaration.
- **Declarations:** const and let, their name, into the nearest region; var,
  into the nearest function's or the file's; a function's name into the
  nearest, its parameters into its own; a class's name, a value and a type;
  an interface's and a type alias's, a type; an import's local; a label,
  its statement's own.
- **Uses:** IdentifierReference, a value; a name in a type's position, a
  type; LabelIdentifier, a label.

## Resolving, within a side

A binding points a name at its declaration, and says nothing more of what
the name is: that's the declaration's to say, an interface a type, a const a
value. An import's is another module's, unknown here, so an import declares
its names as both, and a name used finds it wherever it's used. Trees round
27, an imported type, maybe: "how do we know job is a type in A"; it isn't
known, and the binding doesn't claim it, the user then: "when binding it
points ot declaration".

From a use's node up through the regions round it, the first region holding
a declaration of its text in its namespace names it. None does: it's free,
a free name, known by its text.

A declaration is seen anywhere in its region, before it or after: let and
const hide an outer name for their whole block, var and a function are
hoisted. Names match by their text, the same or not.

## Pairing, across the sides

Proposed, two rules, the first first.

1. **A declaration the facts keep,** its name node the same variant in the
   same place, pairs its binding with the other side's, renamed where its
   text changed. Facts round 2: a declared name renamed, its node kept.
2. **Any binding left, by its region and its text:** the same text declared
   in paired regions, or free on both sides, is the same binding. So
   `const count = 0` made `let count = 0`, the declaration taken out and put
   in whole, keeps its uses: `count` is declared in the same region, by the
   same text, on both sides.

Regions pair as the facts keep their nodes. Free names pair by their text,
what's outside the snippet being the same on both sides.

## Where names go now

Since 2026-12-21's three layers (TREE_DIFF.md): which binding a name is, the
same one renamed, another retargeted, a free one, "established", is the
semantic binary layer's, kept or taken out and put in by it; a rename or a
retarget as a record, the semantic taxonomic layer's. The structural layer reads no names.

## What the structural layer does with it: nothing

Since 2026-12-21 (TREE_DIFF.md, the layers renamed): the structural layer
reads no names. A name is a node like any other, kept by its kind and place,
its text, changed, taken out and put in. Renames, retargets, free names,
names newly hidden or left behind, "established", all the semantic layer's.
What follows was written for the facts layer, the structural under its old
name; it stands as what the semantic layer reads.

## What the facts do with it (the old names)

- **A declared name:** kept by its place, as any node; its token taken out
  and put in where it's renamed.
- **A use whose text changed:** its binding paired, kept, its token taken
  out and put in, a rename; not paired, a retarget, taken out and put in.
- **A use whose text didn't change:** kept, as any node the same in its
  place, even where what it names changed: proposed. Facts round 7, a use
  newly hidden and a use left behind by a rename, both maybe, leaning to its
  node out and in: "im not sure if upstream IdentifierReference change is in
  scope here". Open.
- **A free name changed:** kept, its text out and in, the mechanical change,
  facts round 7, log made warn and draft made final, both free: "A to me is
  the presumptive... B assumes semantics". Free names that trade places,
  facts round 1's swapped operands, each out and in, the names established
  already (open 8).
- **A property's name:** no binding, kept by its place (facts round 2).

The facts still only take out and put in; resolution decides only, for a
name whose text changed, whether its node is kept. Agreed after the note,
the user: "that sounds fine for now".

## What the informed layer does with it

- **A rename:** the token replaces on the kept names, a declaration and
  every use, read as one rename. Where the facts took a declaration out and
  put it in, a function made an arrow, the informed layer may pair the two,
  its binding paired with them, its uses read as renamed or the same.
- **A retarget:** a node replace of the use, the same variant.
- **A use left behind by a rename:** `total` renamed `sum` where it's
  declared and one use left `total`, now naming nothing in view; the facts
  keep it, its text the same, and the rename reads which uses followed it
  and which didn't, never claiming the use changed.
- **A use newly hidden:** `const total = 2` put into an inner block, a use
  there now naming it; the facts put the declaration in and keep the use,
  and the informed layer reads what it names now.
- **Moves and copies:** a binding's declaration moved is a pairing across
  places, the informed layer's, weighed with the rest.

## The core knows no language

Region, declaration, use and namespace are structure any language with
names has. TypeScript: blocks and functions, const and var. Markdown, in
phase 2: a link reference definition, `[foo]: /url`, declares `foo` into the
document, and `[text][foo]` uses it; footnotes the same, in a namespace of
their own. Prose: none.

## Open

1. **A use's namespace by its place:** an IdentifierReference in a type's
   position looked up among types. In the format: a use's place, anywhere,
   or filling a slot of a variant, `{ variant: "IdentifierReference",
   place: { kind: "SLOT", variant: "TypeReference", label: "name" },
   namespace: "TYPE" }`, there in place of the use anywhere; trees round
   27 to judge it.
2. **Seen only after its declaration,** for a language that needs it. In
   TypeScript, which name a name names is its region's all through, its
   declaration above it or below. What differs is when the binding has a
   value: a function's is hoisted, there from the region's start, so a call
   above the function runs; a const's or a let's isn't, read above its line
   it throws, the temporal dead zone. Trees round 25: a function called
   above it, yay, the user then, "its about hoisting"; a const used above its
   line, maybe. Whether the trees say so, and how, open.
3. **Several declarations, one binding:** TypeScript's declaration merging,
   a function's overloads.
4. **Imports and exports:** `import { a as b }` declares `b`; `export { a }`
   uses `a`.
5. **Members:** `this.x`, `obj.x`, a class's members: names by their place,
   no binding, as property names are; or bindings of a region of their own.
6. **Matching names:** by text, or a language's normalizing, Markdown's
   link labels folding case and space.
7. **Drawn,** in the tools: each name's box says what it names, declared
   here, the line its declaration is on, or free, resolved within its side
   as above (`tools/shared/source/binding.ts`), and under the snippet a list,
   a row a name used, its line and what it names, read without searching
   the tree; the description lists the regions, declarations and uses for
   the tree's variants. A sketch brings entries in place of its language's,
   a variant brought keeping its own, and takes one out by its name,
   `declaration ImportDeclaration imports`. Pairing across the sides isn't
   drawn yet.
8. **Established, not declared:** facts round 7's free name changed,
   log made warn, the user: "A to me is the presumptive... B assumes
   semantics... nodes are tangible things in a way... A is just pointing out
   the mechanical change... which a downstream layer can perhaps better
   interpret"; and on price + tax made tax + price, "they already exist / are
   established even though they arent bound /declared... so swapping spots
   they are swapping their node... its about being established regardless
   if declared upstream". So, proposed, not settled: a name whose text
   changed in place keeps its node, its text out and in, unless the new name
   is already established in the original tree, declared or free, when it
   arrives there, its node out and in. It agrees with every name settled,
   renames, retargets, swaps, without resolution. Open: declarations put in
   or taken out by the change, "weird cases where the declarations get
   introduced or removed in the proposed tree"; and literals and words,
   "maybe... and probably partly". For a round.

## How it's judged

- **The entries,** in tree rounds, the TypeScript trees target: a variant
  frame holds one node, and what a name names needs the whole tree. A frame
  a snippet's tree and one name in it, each sketch the entries it proposes
  and so what the name names, drawn on its box; the sketch picked, judged
  yay, its entries into the description.
- **The facts on the open points,** in facts rounds, each drawn with each
  use's binding beside it.
- **Measures:** planted renames and retargets, both kinds of error counted.

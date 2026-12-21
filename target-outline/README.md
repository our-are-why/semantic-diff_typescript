# The target outline

The cases semantic-diff is held to: a representation of the diffs wanted,
standalone from semantic-diff's code and its models, so the code can change
under it without the cases changing with it.

Each target is a folder of its own, judged and shown by the same tools:

- `diff/`: what's drawn between two snippets, for every language.
  - `Case_SemanticDiff.ts`: the format of a case.
  - `cases/`: the settled cases, each a file named by a random slug.
  - `rounds/`: the rounds being judged, working files, ignored by git.
  - `issues/`: what's to come, each with its repro.
- `languages/`: each language's snippets, and the tree each is read as.
  The tree's shape is one for every language, so diffs can be made from it
  whatever the language.
  - `Case_Tree.ts`: the format of a tree case, every language's.
  - `Variant_Tree.ts`: the format of a language's description, each of its
    variants a template its nodes are held to, and what its names name, its
    regions, declarations and uses; `templates.ts`, helpers for writing one.
  - `typescript/`, `markdown/`, `text/`: TypeScript's and JavaScript's,
    Markdown's, plain text's, each its description, `Variants_<language>.ts`,
    and its own `cases/` and `rounds/` as the diff target has them, and
    `issues/` once it has any.
- `tree-diff/`: pairs of snippets in one language, each read as its tree,
  and the diffs between the two trees, of the diff target's kinds, each
  over runs of a node's parts and places between them instead of stretches
  of text. Shared by every language, as the trees are. Three targets, a
  layer each, with its own `cases/` and `rounds/`:
  - `structural/`: the tree's changes as they are: a node of the same
    kind in the same place kept, the text changed inside it taken out and
    put in, runs taken out and put in, nothing saying what became what.
  - `semantic-binary/`: which things are the same things, by what they
    mean, each node still only kept or taken out and put in: a function made
    async the same function.
  - `semantic-taxonomic/`: what became what, each change sorted into its
    kind, replaces, renames, retargets, moves, copies, swaps, wraps.

  Each layer is read from both trees and the layer under it; all three
  describe the same changed text.
  - `Case_TreeDiff.ts`: the format of a tree diff case;
    `Issue__Case_TreeDiff.ts`, of an issue.
  - `cases/`, `rounds/` and `issues/`, as the diff target has them.
- `tools/`: the gallery and the judge, and the code they share. The targets
  they serve are listed in `tools/shared/source/targets.ts`.

## Drawing

A case is drawn, in the judge and in the gallery, as a literal rendering of
its data, with as little indirection between the drawing and the data as can
be, so that what's judged is the data itself. Applications built on
semantic-diff are free to draw a diff their own way: one might draw a line
put in as the statement alone, where the data covers the whole line, indent
and line end.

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
- `tools/`: the gallery and the judge, and the code they share. The targets
  they serve are listed in `tools/shared/source/targets.ts`.

## Drawing

A case is drawn, in the judge and in the gallery, as a literal rendering of
its data, with as little indirection between the drawing and the data as can
be, so that what's judged is the data itself. Applications built on
semantic-diff are free to draw a diff their own way: one might draw a line
put in as the statement alone, where the data covers the whole line, indent
and line end.

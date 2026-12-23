# Snippet to tree

A snippet of TypeScript or JavaScript read as our own tree, by its language's
description and nothing else. What's read is what everything after it is
built on: orientation now (`ORIENTATION.md`).

## What's here

- `tree/Node.ts`: a node, its kind and its parts in order; brought in
  2026-12-21, the first piece.
- `tree/Part.ts`: a node's parts, the second piece. Tokens are two kinds,
  SYNTAX, its text the language's, fixed or chosen, and CONTENT, its text
  the writer's; the archive's NAME, REFERENCE, LITERAL and WORD folded into
  CONTENT, since each variant always held the same one and nothing read
  them: what the content is, its node's variant says. Holders are SLOT,
  SHARED and ATTRIBUTE, as in the archive.
- `tree/Description.ts`: a language's description, the first piece of
  snippet to tree. Variants, fragments, bases and the axes of attributes.
  A template's elements each have a count; the archive's SAYS is CONTENT,
  with no kinds. Nothing in a template is written twice: a fragment, a
  piece of template no node is of, is placed by name among another's own
  elements, with what goes inside it where its OWN spots are, a list round
  its items; or taken, all of its taker then inside it. Fragments place and
  take other fragments, so a core like a signature comes in configurations,
  and wrappers in bundles. A variant's template is its own
  elements, its own$, inside what it takes, its take$, and what its bases
  take. Bases group variants by what they are, a
  tree, each taking fragments for every variant under it. The variants take
  the fragments, not the other way round, so each variant says what it's
  made of. Names, standing, token rules and proposals stay in the archive.
- `tree/templates.ts`: helpers for writing a description, one for each kind
  of element; what they give is the element itself.
- `languages/typescript/TYPESCRIPT__Description_Language.ts`: TypeScript's
  description, the second piece of snippet to tree, reading JavaScript too.
  Seventy-eight variants, those the settled cases use, the words of their
  attributes, and those only their slots need; fifteen fragments; eight
  bases, those that take a fragment or that a slot names; six axes. The
  other variants stay in the archive until a case needs them, the other
  bases until something reads them.
- **Each slot says what may fill it**, one or more variants or bases,
  `value` any Expression, `body` a ClassBody, as the archive's
  `VARIANT_BASES.md` designed it. What may is the specification's to say,
  not a round's, as far as the variants here go; a round judges how a thing
  is drawn, which node it is. Syntax only: not whether a name is declared
  or a value is of its type. By their test, every settled tree of the
  variants here keeps to it.
- **Each content token says what its text may be**, a pattern, and the texts
  it's never: a name the specification's, a variable's never a reserved
  word; a number the specification's; a word Unicode's rule for words, and
  two things more, a hyphen joining and `e.g.` one to its last full stop.
- **How tight an expression binds is said slot by slot**: a slot a node
  starts or ends with says whether what fills it binds as tight as the
  node, tighter, or any way, and the base Expression's order says which
  variants bind tighter, the specification's levels. So `a + b * c` has one
  reading, by the description alone. Checked by hand with a throwaway
  reader that knows only the description: of 1.2 million texts of this
  description's operators, the 60,850 TypeScript takes, and of 140,468 of
  every operator the archive has settled, the 107,386, each read one way,
  TypeScript's.
- **A comment is held as TypeScript's compiler has it**, "stick with
  typescript over prettier": after a token on its line, by what holds that
  token; directly above a thing, by the thing; with a blank line under it,
  on its own. Each variant says for itself which comments it holds.
- `tree/expand.ts`: a variant's template written out whole, no fragment,
  take or base left in it, for whatever reads templates. By its test, each
  one expands to the archive's template, so no tree changes.
- `tree/automaton.ts`: a template as steps, what may come next after each of
  its leaves, no group, choice or count left.
- `tree/read.ts`: a snippet read as a tree, by its language's description
  and nothing else, no parser's tree in between: the description made into
  functions once, one for each leaf of each template, composed of small ones,
  and reading is calling them (`BRANCHES.md`). One rule: each part is the
  longest it can be, the first one first. What that alone doesn't decide, a
  slot says in the description: how tight it binds, what it never starts
  with, where on its line it lies, where its text ends; and a `;` where it
  may be left out. By its test, every settled snippet of the variants here,
  231, is read as its settled tree. What the description hasn't isn't read,
  and says how far it got. However long a list is, it's read in a loop; only
  nesting goes deeper, a thousand ( in one another read, three thousand too
  deep.
- `tree/kept.ts`: a value made once for its key.

## Open

- Variants TypeScript has and the description doesn't
  yet, brought from the archive as cases need them; a comment inside an
  expression, `a /* x */ + b`, which no variant holds yet; the compiler,
  in the tests only, saying each snippet is valid code.
  Where a comment may go is the specification's; which node holds it, or
  whether it stands on its own, is judged, and said variant by variant.
  Not decided yet: a comment above an import. Not judged yet: a comment in
  an array, a parameter list or an import's names; a property named by a
  number, or by a string with a space in it; a doc comment, `/** */`.

# semantic-diff: founding document

## Why this project

This project reads two snapshots of a tree and says what changed between them, semantically.

semantic-diff is written in TypeScript on Bun, in the repository `semantic-diff_typescript`.

## Scope

The project has two parts.

1. **The tree contract and its adapters.** One tree shape that every language and text can be parsed into, and reference adapters that produce it: tree-sitter for TypeScript first, Markdown later. The adapters hold every language decision, such as reading a run of `//` lines as one text, cutting prose into sentences, or folding a word's case.
2. **The core.** Two trees in, their semantic difference out: identity, alignment and reading. The core knows no language.

The adapters are in scope because a tree's shape decides half the outcome.

Out of scope: what is done with the difference once it is read, such as cutting it into line-based changes, telling an agent, or drawing it on a page. Two snapshots are the base case. A sequence of snapshots, keeping identity consistent across versions, may come later.

```
  TypeScript text            Markdown text (phase 2)
        |                            |
+-------v--------- Part 1: the adapters -------v----------+
|  tree-sitter adapter          Markdown adapter          |
|  comment blocks, words, case  sentences, words, case    |
|        |                            |                   |
|  [ The shared tree: one contract for every language ]   |
|  [ type, span, children, fixed, loose, name, unit, key ]|
+-------------------------|-------------------------------+
                          | two snapshots in
+-------------------------v--- Part 2: the core, no language
|  1. Identity: the pairing, which node is which, by evidence
|  2. Alignment: the box tree, kept, moved, replaced, put in, taken out
|  3. Reading: units and roles, what a reviewer decides at
+-------------------------|-------------------------------+
                          v
     Out: the pairing, the box tree, the reading (versioned JSON)
```

The adapters hold every language decision; past the shared tree, nothing knows which language it came from.

## Phasing

Each phase widens what the project reads, and ends at a gate.

1. **TypeScript only.** The tree contract, the TypeScript adapter, the core, and an exhaustive TypeScript test suite. Gate: every judged TypeScript and JavaScript case drawn as judged, both kinds of error measured and none left unaccounted for, the suite's coverage matrix filled.
2. **Markdown joins.** Its adapter and the prose rules, sentences, words, case, with an exhaustive suite for both languages together. Gate: the same, for both.
3. **Generic.** More languages through the same contract. Whatever still turns out to be language-shaped moves out of the core and into an adapter.

## The tree contract

The contract is written as requirements first, and only then matched to a format. unist is the leading candidate, not yet chosen.

### What the core needs from a tree

1. A **type** for each node.
2. A **span**, counted in code points, so text in every script counts alike.
3. **Ordered children.**
4. **Every non-space character in a leaf**, so no change can hide.
5. Per node: **fixed**, a token whose text the grammar fixes, such as a keyword or a mark; **loose**, a node that may stand anywhere, such as a comment; **name**, the span that names a declaration.
6. Per type: **unit**, what a reviewer decides at; **transparent**, what only shapes the syntax, such as parentheses.
7. An **identity key** per leaf, folded where the adapter says case is the position's, as for prose words.

### unist against those needs

[unist](https://github.com/syntax-tree/unist) is a small published spec for syntax trees. mdast (Markdown), nlcst (prose) and hast (HTML) build on it.

| Need | What unist gives | Work for us |
| --- | --- | --- |
| Type | `type` | None |
| Span in code points | `position`, with line, column and an offset in UTF-16 units | Convert, or define offsets as code points in our profile |
| Ordered children | `children` | None |
| Every character in a leaf | Not required; mdast drops syntax such as `**` and list markers | Our adapters complete the tree |
| Fixed, loose, name | Nothing; `data` is free-form | Typed `data` fields in our profile |
| Unit, transparent | Nothing per type | A schema beside the tree, per adapter |
| Identity key | Nothing | A `data` field, or a fold rule the core applies |

**Benefits.** A published, stable spec with a vocabulary people know. Markdown and prose parsers already emit it, which helps the Markdown phase. It is plain JSON, has utilities for walking and selecting, and leaves room for extension in `data`.

**Shortcomings.** Most of what the core needs sits outside unist, so the profile is most of the work either way. Its offsets are UTF-16, not code points. There is no tree-sitter to unist adapter we can rely on, so we write one either way. Object trees cost memory, and the core flattens them anyway.

**Alternatives.** Our own minimal spec. Tree-sitter's node model as the contract, which ties the project to one parser. GumTree's tree (type, label, position, length), minimal and without our facts. srcML, which is XML and code only.

### How we decide

1. Write the requirements above as the contract, with tests.
2. Build the TypeScript adapter to emit both a plain spec and a unist profile, on a small corpus.
3. Compare completeness, cost and code size.
4. Decide before the core depends on the format.

The current leaning: the core works on its own flat tree, and unist is the exchange format if the comparison favours it.

## The core

The core has three stages.

1. **Identity**, the pairing: which node on one side is which on the other. Equal content means identical, not the same thing, so a pair needs evidence weighed by rarity and context. The first approach gives each word a fingerprint that grows from its own text to its neighbours', and pairs it where that fingerprint is found once on each side.
2. **Alignment**, the box tree: what is kept, moved, replaced, put in or taken out, nested to any depth as one tree. Every change is boxed, spacing included, and each box knows its counterpart on the other side.
3. **Reading**, units and roles: what a person or agent is told, at the grain a reviewer decides at.

Rules: a move is a claim that needs evidence; no length or share cutoffs, since they hide errors; one source for each fact, with the rest derived; built right by construction, not repaired by later passes.

**Known hard problems:** twins paired with the wrong copy; sentences as things that can move; case; and boxes that break the tree, partly over another or in pieces.

## What comes out

The core returns three things, as plain JSON with a versioned schema, so a stored reading made by older rules can be recognised and read again.

| Output | What it holds |
| --- | --- |
| The pairing | Each node on one side and the node it is on the other, or none |
| The box tree | Each box's kind (kept, moved, replaced, put in, taken out), its side, its span, its parent box and its counterpart across |
| The reading | Units, each with its kind, its parts and their roles (taken out, put in, moved out, moved in), and the names renamed |

The box tree is what a page draws. The reading is what a person or agent is told. The pairing exists to explain both and to check them.

## The tests

The tests are the project's most valuable part. Each states a behaviour against semantic-diff's own API

### The layers

| Layer | What it holds | Phase |
| --- | --- | --- |
| Judged cases, the user's verdicts as tests | Every case the user marked, drawn as judged | TypeScript and JavaScript first, Markdown in phase 2 |
| Hand tests, each named for what must hold | The tree contract, identity, the box tree and the reading | The code ones first |
| Properties, random edits with a known truth | Readings checked against what was planted | First |
| Checks every reading is held to | Nothing outside the parts differs; one tree, nothing unread, each move one box at each end | First |
| Measures, outside the suite | Planted truth counting both errors; the history measure on real commits; mutant and oracle campaigns | First, with a planted truth for code |

### Exhaustive for TypeScript

1. **A matrix of edits by context.** Edits: put in, take out, replace, move, swap, wrap, unwrap, extract, inline, rename, reorder, duplicate, rewrap, re-indent. Contexts: statements in a block, top-level declarations, expressions, call arguments, object and array members, types, classes and their members, imports and exports, comments, strings and template literals. Each cell gets a planted truth and at least one judged case.
2. **The grammar covered.** Every node type in tree-sitter-typescript's grammar appears in some test.
3. **Real changes.** TypeScript commits from real repositories, measured both ways.
4. **Exit.** The matrix filled, both errors measured and accounted for, and every judged case drawn as judged.

## How we work

- **The user judges behaviour, never code,** in rounds of small concrete cases, smallest first and growing. Each frame shows the drawing, the rule expected and a prediction written beforehand. Verdicts are yay, kinda, nay or maybe, and each becomes a judged case.
- **Both kinds of error are measured on every change:** pairs and moves missed, and pairs and moves made falsely. A change that trades one for the other says so.
- **No hiding thresholds.** A cutoff that makes a reading look right by hiding a fault is removed, and the fault it hid is counted and fixed at its root.
- **Built by construction, not repaired.** One source for each fact, the rest derived, as few passes as possible, and the count of what remains reported.
- **The core knows no language.** Every language decision belongs to an adapter.
- **No hidden changes.** Every change is boxed, spacing included.
- **Old tests yield to the design** once the user has decided it.
- **A deterministic suite,** fixed seeds, one heavy job at a time, and a red suite means fix, never rerun.

## Open decisions

- [x] **The project's name, and the folder for its repository.**
  semantic-diff, in the folder `semantic-diff_typescript`, its remote
  github.com/our-are-why/semantic-diff_typescript; decided 9 December 2026.
- [ ] **Code style and naming,** to settle before the first code.
- [ ] **The project's layout,** its parts and their folders, decided with
  the first code.
- [ ] **unist profile or our own spec,** decided after the comparison in The tree contract.
- [ ] **The output schema** for the pairing, the box tree and the reading.
- [ ] **The TypeScript parser.** tree-sitter-typescript is the likely one. TypeScript 7's compiler is native, with no JavaScript API, so it is not an option for now.
- [ ] **What exhaustive means for phase 1,** settled as the coverage matrix's rows and columns.
- [ ] **Two snapshots or a sequence.** Two for now; a sequence when a need for it shows.

## For the next session

- **The user's working agreements** are under How we work above, and in
  the READMEs of `tests/` and the judge, `target-outline/tools/judge/`.
- **Code style** is open: ask before writing the first code.
- **The first item of work** is phase 1: the tree contract as tests, then
  the TypeScript adapter built both ways for the unist comparison.

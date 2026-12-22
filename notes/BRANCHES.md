# Fewer branches, once it works

A pass over code that already works, new or being refactored: every branch
in it looked at, and those that needn't be there taken out, by composing
small functions, by dispatch on a kind, or by data shaped so the question
isn't asked. The branches that say something real stay. The count is for
finding them, never a number to reach.

## When

After the thing works and before it's committed. Never while it's first being
written: what the right pieces are shows only once it runs. And only with
something to hold it to:

- the results it has to give, compared whole, such as the settled trees;
- its tests, and breaks tried on purpose that they catch. A break they miss
  is a gap to close first, or the pass can lose something unseen.

## How

1. **List every branch**, with its line: `if`, `?:`, `&&`, `||`, `??`,
   each `case` of a `switch`, `continue`, an early `return`, a loop's condition.
2. **Ask of each: who can answer this, and how early?** Most are asked
   later than they need to be, or only because of how the data's shaped.

   | The question | What it becomes |
   | --- | --- |
   | Did I find anything? | A list, empty where nothing was: `map`, `filter` and `flatMap` go on from it |
   | What kind is this? | A map from each kind to its own function, typed so a missing kind is refused |
   | What was I asked for? | Known before anything runs: a function made once, out of small ones, with only what was asked inside it |
   | Is it in the table? | A table with no gaps: everything's default first, the special ones over it |
   | Is there more, or is this the end? | The ending put last among the options, a kind like the others |
   | Which outcome is it, if none of these? | The last resort put last in the list, the first one taken |
   | Only the data being worked on can say | Nothing: it stays |

3. **Try it on a copy, the whole of it.** Reading the code to judge what can
   go is guessing, and guesses here have been wrong both ways. Try even the
   ones that seem to have to stay: argue for a branch only after trying.
4. **Hold the copy to the same results, tests and breaks**, and to its speed.
   A break may loop for ever: cap its memory and its time
   (`tests/README.md`).
5. **Say why each branch left is there**, in a line. One that can't be
   justified goes back to 2.

## When not to

A branch forced out is worse than the branch. It's been forced when:

- **the condition's still there in other clothes:** a `filter` on a list of
  one, a map with the keys true and false, dispatch on "found" and "not
  found";
- **it needs a cast**, or a type loosened, to be written;
- **it's harder to say what it does** than the `if` was;
- **it's a definition:** two facts, both needed, `startsLine && close`, is
  the rule itself, not a choice between cases.

Then write the plain condition, its cases side by side and stated alike: no
`continue`, no early `return` jumping over the other case.

## The first time: `tree/read.ts`

48 branches, now 6. Guessed first at 34 that could go, then 40, eight argued
for as real; tried, half of the eight went too. What did the most:

- each leaf of a template a function made once when the description's
  loaded, `held(label, longest(lying(line, filled(names, loosest))))`, the
  same words the description says it in;
- the loop over a node's parts, a step's options always ending with REST or
  NONE, so the next is taken and dispatched on, nothing checked.

One was forced and put back: "never starting with these" had become a
`filter` on a list of one, and is a plain condition again. The six left: does
a pattern match; is a token's text fixed or one of several; does it start
with what it never may; is a comment above something; and two for
remembering what's been worked out.

## The second time: the rest of it

The matching, the diff, a template's steps, the whitespace check: 32
branches, now 16. What did the most:

- a delimiter given a number the other side never has, where it's read, so
  nothing after has to ask whether a part's one;
- both ways on from a pair built, and the better of the two taken by the
  comparison that was there already, nothing asked of which it may be;
- a template's end one of the things that may come next, its place the one
  past the last leaf.

What it taught besides:

- **A break nothing catches may be a branch that needn't be.** No test minded
  a template never being nothing, since a node has a part at least: so the
  steps never offer it, and the reader's check for it went.
- **Time the copy, and look at its memory.** A count kept in a map read
  better, and took four times as long: the branch it saved is back, with that
  as its reason.
- **Forced can be long as well as odd.** The template's end was first a kind
  of leaf: a row in every table and eighteen lines more in the reader. As the
  place past the last it's seven, and the steps are as many shorter.
- **See that the copy's checks run.** Its type check had no `node`, said so
  where nobody looked, and let an error through.

## The third time: all of it again, the tests too

The code 30 branches, now 27; the tests 108, now 57, five `switch`es on a
kind among them, which the count hadn't been counting. In the code:

- `lineUp.ts`, left alone the time before for want of an idea: how long a run
  may be up to a place is how long it may be from it on, the lists turned
  round, so one function does for the two that mirrored each other.

Tried, and put back:

- a template's steps with no asking whether a piece may be nothing: the same
  for all of TypeScript's, and overflowing on a group repeated whose parts
  may all be left out;
- the best run kept without stopping early: a fifth slower on the worst list.

**A test's branches are held to more than passing.** A test made shorter
passes as easily when it's stopped looking. So the breaks are run on the old
tests and the new, and each has to fail as many. What a slow check restates,
the rule in plain conditions, stays as it is.

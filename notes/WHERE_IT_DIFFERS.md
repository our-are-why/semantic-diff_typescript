# Where it differs

What was tried, in the order it was, what was wrong with it as well. What it came to
is `CORNERING.md`.

Two ways to say what's different between two trees from their encodings
(`ENCODING.md`), and not what's the same. Both tried 2026-12-23 outside the
project, on skeletons only at first, and neither brought in. Then, with content,
the two keys grown into three directions: the last section, and the most
promising.

A whole piece found says what's the same. Turning that round says less than it
seems to, because of how each spreads:

- **Same goes down.** A piece found on the other side has all under it there too.
- **Different goes up.** One change, and nothing that holds it is found either.

So all the pieces one side has none of hang together in one, from the file down,
however many changes there are: in all 41 of the settled pairs whose skeletons
differ. It holds the changes and can't say which of it they are. It's small,
though: about 50 nodes of 20,714 with 6 edits, 80 of 101,205 with 12.

## Two keys to a node

The piece's key is made from the bottom up: the node and all under it. The other
is made from the file down: **its way**, the codes from the file to it, nothing
of what's under it or beside it. By its way it's same that goes up and different
that goes down. The two together:

| What's under it | The way to it | It |
| --- | --- | --- |
| there | there | is as it was |
| not there | there | only holds a change, or is one more of what's there |
| not there | not there | is the change |
| there | not there | is as it was, under something new |

An `if` put round `write(job);`: the file, the function and its body only hold it;
the `if`, its branch and its condition are the change; `write(job);` is as it was,
under something new. Two look-ups a node, each way a number from its holder's and
its own code, one pass over each side. Nothing's lined up and nothing's chosen.

What came out right by it: the `if`; an argument put in, just the argument; `+`
made `===`, one on each side. An `if` put round is the hard case for anything
that pairs a level with the same level, and is an ordinary one here.

## Where it falls short

- **In a long file it goes blind.** 4,000 lines with 6 edits, 10 nodes the
  change; 16,000 with 12, none, four of them an `if` put round. A way by kinds
  alone is every such place's: function, body, `if` is somewhere in any file. Of
  318 nodes over an edit, every one's way was on the other side, once only for 15%
  of them, 67 places to a way on average.
- **One more of what's there isn't seen by its way**, only by how many there are,
  1 : 2, and that doesn't say which.
- **As many put in as taken out** in places alike, and the counts are even: the
  12 edits' were partly lost so.
- **Siblings that trade places** aren't seen by either: a way has no order in it,
  and each piece is still there. Three of the 41 pairs.
- **A node with none under it has no piece**, so nothing says it's as it was: the
  names beside a `+` made `===` come out as the change with it.
- **A copy of a shape under itself**: `send(message)` made `send(trim(message))`
  has the inner call as the old one under something new. By skeletons that's as
  good a reading as the other.

Of the 41 pairs it had the change itself in 20 and only a count in 6. It had
nothing in 15, but it was asked badly there: ways were looked at only for nodes
whose piece was missing, and a line put in like one that's there isn't missing.
In 12 of the 15 the ways aren't as many on the two sides; the other three are
siblings trading places. **Next time, count the ways of every node.**

## What to try

- **Content in the way**, since tried, below: function `save`, body, `if`. It should say which
  function, and that's what a long file lacks. But a name in a way makes all below
  it differ when the name's changed, so it's a second way beside the kinds' alone,
  not in place of it: there by its kinds and not by its names is a name changed
  above.
  Which content is a node's name wants no knowledge of the language if it's what's
  its own or held right under it by a node that holds none; whether that's too
  much, a long list of names, is to be seen.
- **The slot in the way**: an `if`'s condition and its body, a sum's left and
  right, are one way now.
- **A way only so far up**, two or three levels, for what has moved whole with
  something round it.
- **What's beside it** in the way, the sibling before and the one after, and not
  its place among them by number, which one put in shifts for all the rest.

## The other: gaps

The cheapest way through both rows, a node left out costing one, and each run
left out a gap. It says exactly what changed: 6 edits 6 gaps, 12 and 12, and with
the gaps out the two sides are the same, in all the settled pairs. But it lines
the two up, so it chooses between ways as cheap; 28 ms for 4,000 lines, 186 for
16,000; and where edits are crowded it took all the memory there was.

Not tried: gaps only within the one small piece that differs, each piece there on
both sides taken as one thing.

## Three directions, once the unchanged is out of the way

Seen from one node, all there is in a tree is under it, above it or beside it.
Each can be asked by kinds or by what's written, and each answer is a list of the
nodes on the other side that look the same from there. First what's unchanged for
certain is taken away from both, a piece whose skeleton and content are both there,
so only what's still open is asked about, and only among what's still open.

- **Under**: its piece's skeleton; its content alone, whatever the skeleton.
- **Above**: its way by kinds; its way by names, a name being the content of the
  nodes right under each holder that have none under them.
- **Beside**: the whole of the sibling before it, or after it, with its own kind.

How many open nodes have a direction with one place only, and whether two
directions that have one have the same:

| | Open | One place by some direction | Two or three have one | The same one | Several, none singled out | Nothing like it |
| --- | --- | --- | --- | --- | --- | --- |
| 4,000 lines, 6 edits | 60 | 57 | 35 | 35 | 0 | 3 |
| 16,000 lines, 12 edits | 118 | 85 | 42 | 42 | 15 | 18 |
| 16,000 lines, 59 edits | 520 | 344 | 180 | 180 | 55 | 121 |
| the 92 pairs | 475 | 443 | 297 | 280 | 13 | 19 |

- **Above says the most**, under the least: something changed in it is why it's
  open. One place only at 16,000 lines with 12 edits: above by names 62 of 118, by
  kinds 17, under by kinds none.
- **Names are what cured the blindness in a long file**, 10 of 118 to 58 against the
  whole other side. Asking only among what's open helped less, 58 to 62.
- **Where two directions differ it says something.** The 17 of the 297 are nearly
  all things that traded places, or had something put round them or beside them:
  under points to where the thing itself is now, beside and above to what's in its
  place. `send(message)` made `send(trim(message))`: under, `trim(message)`; above,
  the new `send(…)`. Both are facts, and which is meant isn't this layer's to say.
- By kinds and by names from above are nearly one view. They count as one direction;
  counted as two they'd seem to bear each other out.

Not known yet: whether what has nothing like it is what was put in or taken out;
what the three kinds of edit made here, lines in, lines out, an `if` put round,
leave untried; and the time, 51 and 330 ms as tried, which grows with the file and
not the edits, and hasn't been worked on.

## One device, its dials turned

All of the above, and `ENCODING.md`'s pieces too, are one thing done with other
settings. From a node, go step after step in one direction; tell each thing met by
one material; keep the places on the other side that read the same so far.

- **Direction**: above; before; after; in, from its first; in, from its last.
- **Material**: kinds, content, or both. An unchanged piece is told whole, by its
  number, one thing however big.
- **Reach**: how many steps. A step more only ever takes places away, never adds
  one. So go on till the next would leave none. How far it got is how much alike,
  as a longer Geohash is a smaller place.

The archive had it as circles round a node (`TREE_IDENTITY.md`), grown every way at
once, so that one change anywhere near spoiled the whole. Each direction by itself,
a change spoils only the one it's in.

Each kind of change leaves its own mark. A name or a value changed, `const` made
`let`: every direction points to one place. A line taken out or put in, a new
`if`: nothing like it, or several alike and none singled out. Something put round,
or two traded: two directions, two places.

### Asked again

What every direction with something to say agrees on, and from the other side back
again, is taken as known: a landmark, told by a number of its own to whatever's
asked next. The same device again, till a round adds none. What's never known is
what one side has alone. This is no longer only facts: that agreeing is enough is
a rule, and a choice.

- It needs no lining up of the two sides, and no case by case: a new kind of edit is
  nothing new to it.
- A piece moved is known and is held by another; two traded are known and in another
  order. Both are read off, not looked for.
- A line written twice next to itself is left as one and two, neither picked.
- The check that needs no judge: what one side has alone taken out of each, the two
  are to be the same, or the same but for what moved or changed order. In 71 of the
  92 pairs they are, in 18 but for order, in 3 but for something held by another,
  each of which is a move. It says nothing known is wrong with the rest, not that
  nothing more could be known.
- Two directions had to agree, at first. A node with nothing beside it can't have
  two, and stayed unknown: `false` in `return false;`.
- Not all that could be known is. With only names changed, or only values, nothing
  should be left, and 8% and 7% of what had to be asked about was, on real code; 10
  and 10 while two directions had to agree. What those are under the fairer rule
  hasn't been looked at.

Open: a piece there several times, all the same, whose twin is inside something
unchanged; when much has changed close together, time grows by the square of what's
open, 0.4 s for 120 edits in 4,000 lines; which way of asking could be left out for
another that says as much.

## The encoding built other ways

Said plainly, the device is the encoding, and all the above is one node's encoding
built one way or another, then looked up among what's open on the other side. Built
as one key a node, not gone over step by step, it's a look-up each way and quick:
thirteen ways in 14 ms at 4,000 lines, 12 edits or 60 (the step by step way took 0.3
s for 60), 47 ms at 16,000 with 24. Tried on the 92 pairs, and on real code with
twelve kinds of edits mixed.

| Built | Stays the same when | Told one place, of what it can speak of, at 16,000 lines |
| --- | --- | --- |
| under, kinds | only what's written changed | 19% |
| under, content alone | only kinds changed, `const` made `let` | 3% |
| above, by kinds; by names | anything changed under it | 34%; 56% |
| the one before; the one after | anything changed in it | 71%; 62% |
| **with holes**: what's unchanged in it told whole, what changed a hole | any number of things in it changed, each in its place | 60% |
| **only what's unchanged** in it, no holes | things put in or taken out too | 78% |
| own kind a hole, the rest told | its own kind changed | 60% |
| in no order | things in it traded places | 4% |
| names by when first seen, 1, 2, 1 | a name changed all through | 14% |
| kinds blurred to the slots they're made of | `const` made `let` | small examples and pairs only |

- **They hardly ever contradict each other.** Of the places singled out, the most
  any way had apart from what most ways said was 8 of 268; the holes, none to 2.
- **Which stay the same says what kind of change it is**, with none of them looking
  for it: all but the order, only the order; content alone, only a kind.
- 80 to 89% of what's open is singled out by some way. On real code the holes seldom
  say what no other way does. What they add is that a second way, made of other
  things, says the same.
- The one before and the one after add most that no other way has.
- Holes need the unchanged known first. The unchanged is what makes them
  different from node to node: all holes, and a holder's like any other.

Other fields' words: with a hole, a **one-hole context**; names by when first seen,
**parameterized matching**, from finding copied code; in no order, a **canonical
form**.

### Round after round

Build the encodings every way, look each up once. Two nodes that a way has as the
only two alike, and no way has either with another, are matched, and share a number.
Then build again, only for what's still open: a hole that's matched is its number,
and the way from the file starts at the nearest matched holder and no further up.
Till a round adds none.

| | Open at first | After each round | Time |
| --- | --- | --- | --- |
| 4,000 lines, 12 edits, four times | 1,370 | 288, 188, 178, 174 | 13 ms each |
| 4,000 lines, 60 edits, twice | 2,633 | 631, 415, 397, 389, 385 | 14 ms each |
| 16,000 lines, 24 edits, twice | 1,645 | 319, 251, 247 | 46 ms each |
| the 92 pairs | 1,030 | 232, then 176 at the end | |

- The first round does most. It leaves less than going step by step did, 385 for
  443 where it's crowded, and in 14 ms for 327.
- What's left taken out, the two sides are the same as before: 71 of the pairs, 18
  but for order, 3 moves. Sides traded, as many are left.
- With only names changed 36 of 650 are left, only values 28 of 726, where none
  should be. Better than 52 and 48, and not looked into.
- That being the only two alike by some way, and no way against it, is enough to be
  matched is still a rule, not a fact.

**Between two siblings**: what holds it, the one before, a hole, the one after. It's
an encoding of the place and not of what's there, so it says where a thing only one
side has would be on the other. Told exactly for 84 of 87 in the pairs; 281 of 326
on real code with all kinds of edits; least where an `if` was put round or a call,
since what's beside it there has gone in.

**A name by its places**: every way down to where it's used, sorted. On small
examples `path` made `place` is found by it in one look. In a file of 16,000 lines,
a parameter's name changed all through its function, none of 12: the old name's used
elsewhere in the file too, so it's not gone. It'd have to be the places inside one
matched holder.

Not tried: how many of each kind there are in a piece,
for how much alike two big changed ones are; what changed as an encoding of its own,
the old and the new together, so that one change made in many places is one look.

### Two questions, not one vote

What was left where nothing should be came from two faults, neither of them a way of
building that was missing.

**A piece was closed for having a like anywhere.** `foo();` made `bar();`, where a
`bar();` was there already: the new one was called unchanged and never asked about,
and its other half was left with none of its kind. So nothing's closed but by being
matched. A piece there several times is told by its number, and is open, and what's
in it too.

**The ways answer two questions**, and were counted as one:

- **Where is this thing?** The ways that tell what's written in it: the whole;
  content alone; itself, and the way to it; its own names, and the way to it; holes;
  only what's unchanged; its own kind a hole.
- **What's in this spot?** The ways that tell what's round it, or only its shape: the
  one before; the one after; between; the way to it; under, kinds; names by when
  first seen.

Two lines traded, and both are right and they differ, so asked as one neither's
matched. Asked apart: first the thing itself, and its spot only where the thing
itself says nothing, on either side.

Things left at the end, a whole one counted once, 24 edits of one kind each on real
code:

| | At first | Nothing closed but by a match | And two questions | There to be left |
| --- | --- | --- | --- | --- |
| a name changed | 14 | 0 | 0 | 0 |
| a value changed | 20 | 0 | 0 | 0 |
| `=` made `+=` | 8 | 0 | 0 | 0 |
| two lines traded | 2 | 20 | 0 | 0 |
| a line moved elsewhere | 6 | 16 | 0 | 0 |
| a line put in | 25 | 36 | 24 | 24 |
| a line taken out | 25 | 30 | 24 | 24 |
| an argument put in | 68 | 82 | 24 | 24 |
| an `if` put round | 31 | 30 | 26 | 24 |
| an `if` taken from round | 32 | 35 | 28 | 24 |
| put in a call | 67 | 50 | 41 | 24 |
| a line written twice | 50 | 47 | 47 | one and two each, neither picked |

- All kinds at once: 48 edits in 4,000 lines, 43 left, 13 ms a run; 120, crowded, 113,
  25 ms; 48 in 16,000, 46, 52 ms.
- With what's left taken out the two sides are the same, but for order and moves, as
  before. In the pairs six more are the same but for order: names that traded places
  are now each other's.
- **Two weak ways built into one** say more than each: its shape and the way to it;
  its own names and the way to it; holes and the way to it; the one before and the
  one after. Without them `=` made `+=` leaves 48 things open, with them none.
- The thing itself before its spot is a choice, and not this layer's: which is
  wanted depends on the diff, a structural one or a semantic one. So where the two
  differ both are to be kept. It's seldom: asked both ways round, 12 nodes of 997 in
  the pairs, in 6 of them, such as two arguments traded; 2 of some 90,000 on real
  code with 48 edits, 7 of some 50,000 with 120. Another 12, 18 and 49 have one
  only with the thing first.
- Two whole lines traded, each the only one like it, never come to that question:
  they're matched before it. That one's now held by another, or in another order,
  is read off the match, and a structural diff can say out and in from it where a
  semantic one says moved.

### At any depth

`f(path)` made `f(wrap(path))`: `path` is as it was, a level further down, so nothing
beside it or above it is. In its spot there's now `wrap(path)`, and by that alone the
two were matched. So one more way of building: **the thing itself, with the spot of
what holds it**, and of what holds that, up to the nearest matched holder; a node
has several encodings by it, one a height. `path` with its own spot on the one side
is `path` with its holder's spot on the other. It asks where the thing is, so it's
asked first. Put in a call, 25 left for 24 there to be, from 41; an `if` put round,
24, from 26; an `if` taken from round, 28 still.

A round's matches are all found before any's made, and the biggest made first. Made
as they were found, which side was gone over first had told in 2 files of 353.

### On what was really changed

Every TypeScript file every commit of this project changed, as it was and as it is,
by the compiler's own parser: 353, 1.2 million nodes, edits of any kind and size.

- 101,242 nodes open at first, 47,014 at the end, 3.9% of all, in 3,578 whole things.
  2.8 ms a file, 34 the slowest.
- With what's left taken out: the same 248, but for order 2, something held by
  another 103. Sides traded, as many left in all 353. 6 crossed.
- **Matches missed**: of what's left with its holder matched, 539 have nothing left
  over there beside them, 330 only other kinds, 153 several of their kind and 42 one,
  and those seen are different things: `pathOf`, `wholeOf`.
- **Matches made falsely**: 10,446 were matched and aren't the same all through. Which
  question matched them tells most:

| | Something written in both | Nothing alike | Nothing written in one |
| --- | --- | --- | --- |
| Where's this thing | 6,869 | 110 | 24 |
| What's in this spot | 1,730 | 1,650 | 63 |

So a match has to say which question it answers. By its spot, `slot("execution")` and
`attribute("static")` are each other's, true of the spot and not of the thing. Read
as the same thing it'd be wrong half the time. The first question's answers can
nearly be read so: 1.6% have nothing alike, `[syntax("true")]` and
`[says("LITERAL")]`.

Open: those 110; the 6 crossed; an `if` taken from round; a line written twice, whose
copies' insides are left too; one project's code and hands, TypeScript only, and the
compiler's trees, not this project's own.

### One rule in place of the list

The ways of building had come to eighteen, one added wherever something was missed:
a patchwork in the making. Each taken out in turn, four added nothing or next to it,
and four did harm. What they do between them comes of one rule: **what's told of a node,
with where it's told from**, every one of the one with every one of the other.

| Told of it | |
| --- | --- |
| nothing | only that something's there |
| its kind | |
| its names | its kind, and what's written right under it |
| its inside | its kind, and what it holds: a number for what's matched or whole, a hole for the rest |

| From | |
| --- | --- |
| anywhere | |
| beside | the one before; the one after |
| between | the two together; its own, or those of what holds it, up to the nearest matched |
| held by | the way up to the nearest matched |

- **Which question it asks follows from it**, and isn't given to each by hand: where
  something written is told, where's this thing; where it isn't, what's in this spot.
- The one number there had been to choose, how many heights up to go, went: up to
  the nearest matched.
- The rest is as it was: two that are the only two alike by some encoding, and none
  says otherwise, are matched; the thing before the spot; a number; again.

Chosen on every other file of the history, judged once on those between:

| On the half not looked at | Left | By the thing, of them nothing alike | By the spot | Crossed |
| --- | --- | --- | --- | --- |
| the list of eighteen | 22,118 | 5,889, 57 | 1,990 | 3 |
| the rule, 4 told, 4 from | 22,112 | 3,651, 31 | 4,249 | 6 |

By the scripted edits: put in a call, and an `if` put round or taken from round,
now leave 24 each, as many as there were; 120 crowded edits 94 for 98. The pairs as
before.

What it costs: more's matched by its spot that the list matched as the thing, of
them 2,607 with something alike in both. They're matched all the same, and how much
is alike can be asked (`ENCODING.md`), but the label says less. A line written twice
leaves 63 for 47, neither copy picked. 6 crossed for 3.

Told also by its shape, or by its content alone, it leaves 0.9% less on the half it
was chosen on and nothing less on the other: left out.

**One taken out at a time misleads.** Without the one before, or without the one
after, nothing was lost; without both, 1,900 more were left. Each did for the other.

### Other trees, other languages, and what "left" is made of

Not a word of the rule changed. JSON and CSS were read by this project's own reader,
from descriptions of nine kinds each written for it in the project's format; Markdown
by a few lines, blocks, sentences and words; and the archive's cases have this
project's own trees by its fuller description. All but the archive's from the
history, what was really changed.

| | Changes | Nodes | Left | Left by size alone, at the least | Fewer at best |
| --- | --- | --- | --- | --- | --- |
| TypeScript | 353 | 1,196,998 | 47,028, 3.9% | 41,116 | 5,912, 0.5% of all |
| JSON | 246 | 168,220 | 2,276, 1.4% | 2,108 | 168, 0.1% |
| CSS | 29 | 18,201 | 1,145, 6.3% | 1,115 | 30, 0.2% |
| Markdown | 70 | 227,845 | 9,449, 4.1% | 8,307 | 1,142, 0.5% |
| the archive's trees | 84 | 1,677 | 125, 7.5% | 109 | 16, 1% |

JSON is one in six or so of its changes, none over 40,000 characters, 4 not read.

**What's left is mostly what was written.** One side has more nodes than the other,
and that many can't be anyone's match, whatever's done. Of TypeScript's 47,028,
4,968 are the originals' and 42,060 the proposals': files grew. So it isn't a count
of what was missed; the last column is the most that could have been.

Of what changed and was matched by content, nothing alike in both: TypeScript 55 of
7,587, JSON 1 of 4,588, none in CSS, Markdown and the archive's. None crossed but in
TypeScript, 8; sides traded, the same in all.

A kind isn't held to: `true` made `false` is matched by where it is. So how many
more of a kind one side has is no limit; it was taken for one at first, and JSON had
fewer left than that.

**Content and position**, by plainer names for the two questions: a match says which
sort of encoding found it, one with something written in it, or one with only what's
round it. There are only the two, and they say nothing of what a thing means.

**How far these figures can be leaned on.** A match takes one node from each side, so
a file of 6 nodes made one of 11 leaves 5 at the least: the difference in size, file
by file, added up. Left, less that, is the most a better matcher could still match.
As a limit it holds whatever the matcher. Counted again for TypeScript from the two
rows and who's matched with whom, by code of its own: the same figures, no node
matched twice, none called the same that isn't, no file under its limit.

It's a loose limit: a line taken out and another put in are rightly left, and count
as if they could be matched. And **it says nothing of whether a match is right**. One
that joins the first node with the first and the second with the second, looking at
nothing, is at the limit exactly, and 68.5% of its matches join two that differ.
So it's never to be given alone. Of this rule's 574,985 matches in TypeScript:

| | |
| --- | --- |
| the very same, all through | 97.21% |
| changed, by content, something written alike | 1.31% |
| changed, by content, nothing alike | 0.01% |
| changed, by position, something alike | 0.94% |
| changed, by position, nothing alike | 0.32% |
| changed, nothing written in either | 0.22% |

Nor does that say the right one of several alike was taken, or that a changed one is
the one a reader would say. Only judging does, and none of these has been judged.

### What the gap is made of, and what says most first

The gap, what's left past the limit, is 2,956 nodes on the side with fewer left, and
as many opposite. Why each had no match, and after the change below:

| | Before | After |
| --- | --- | --- |
| of its kind are left over there, and nothing else in common | 1,463 | 1,450 |
| none of its kind left over there | 452 | 460 |
| the very same left over there, more than one, and nothing says which | 600 | 597 |
| its encodings point to different ones, or it's not pointed back to | 441 | 286 |
| **all** | 2,956 | 2,793 |

- **The first two, two thirds, have nothing to be matched with** as far as the
  encodings can tell: something taken out of a file where something else was put in.
- **The third can't be told by anyone from the two trees.** `element.element$` taken
  from two places and put in two others: there's no more to them than that. Rules
  can pick; none can know. As a group it can be said without picking, these two are
  among those three, as copies are (`ORIENTATION.md`).
- **The fourth was the rule's.** An encoding that says next to nothing, something
  after the last function, had a vote as good as one that says more, an end of file.

So **what says most is asked first**: what's written, then the kind, then only that
something's there; and what an earlier one speaks of, a later one isn't asked. It
was so already of content before position, and is now one order and not a special
case. The path the choice took: both halves of the history, 47,028 left to 46,702,
matched by content with nothing alike 55 to 44, crossed 8 to 7; the other languages,
the pairs and the scripted edits the same or better in each. The second half's been
looked at twice now, and is no longer unseen.

### Is it one rule

It's one idea, and three things decided apart from each other, each of which could be
changed without the others:

1. **How an encoding's built**: what's told of a node, by where it's told from.
2. **When two are matched**: the only two with some encoding, and none as strong says
   otherwise.
3. **Which is believed first**: what says most.

And it's done again till nothing's added. None of it speaks of a kind of edit, a
language or a kind of node.

What looked bolted on, each tried without, over all 353:

| | Left | |
| --- | --- | --- |
| as it was | 46,702 | |
| no first step of its own for what's the very same | 46,648 | it's only the strongest telling, everything told; apart it's quicker, 3 ms for 18 |
| a match that would cross one made before is refused, where it had undone that one | 46,720 | none cross, for 7; nothing's undone. Taken |
| the spot of what holds a node, any height, from every place and not only from between | 47,401 | |
| from none | 47,238 | and something put in a call's lost again |

**The least sound of it** is that last: heights only where both neighbours are told.
There's a reason to be had, one neighbour of a holder far up says little and two say
more, but it was found by trying and not by the reason. The other is what counts as
a node's names, what's written right under it: plain, and chosen.

### The nearest first, and no exception

Heights only from between was an exception, there because every place had as good a
vote however far off. What says most first had been held to for what's told of a
node and not for where it's told from. Held to for both, there's nothing to except:

- **A question** is something told of a node, with a place: its own, or that of what
  holds it so many levels up, no further than the nearest matched. Every place
  alike: before, after, between, held by.
- **The questions are in one order**: content, then kind, then only that something's
  there; and in each the nearest first. The next is asked only when all before it
  add nothing; when one adds a match, from the first again.

So putting the exception back makes it worse, 24,806 left for 24,546 on the half it
was chosen on. Against the way with the exception, crossing refused in both:

| | Left before | Left now | |
| --- | --- | --- | --- |
| the history, half chosen on | 24,730 | 24,546 | by content, nothing alike 19, 17 |
| the other half | 21,990 | 21,648 | 25, 12 |
| two releases of the `typescript` package, unseen, 48 of 75 files that differ | 34,159 | 33,947 | fewer left in 16, more in 4; 56 of 2,042, 66 of 2,637 |
| Markdown | 9,435 | 9,427 | |
| JSON | 2,272 | 2,358 | fewer in 16, more in 4, one of them 156 |
| CSS | 1,133 | 1,141 | |
| the 92 pairs, the archive's trees | 134, 125 | the same | |
| scripted, twelve kinds each alone | | the same, a line written twice 59 for 63 | |
| scripted, mixed: 4,000 lines, 12; 60; 16,000, 24 | 37, 91, 36 | 40, 89, 46 | |

- Many more are matched by content, 10,067 in the history for 7,526; of those by
  position 3,177 have something written alike, for 5,464. That had been the cost of
  the one rule, and it's mostly gone.
- **Not better everywhere**: the mixed edits, the one JSON file and CSS a little. Not
  looked into.
- **Slow as it's written**: some 60 ms a file for 4, and 35 s for one of 18,000 codes
  with 11,000 open. After each match every question's asked again of every node
  open, though only what's round the match can answer otherwise. The other 27 of the
  75 weren't judged for that. To be put right before it's built.

### What's still decreed, and a try with no order and no votes

Gone over for what's been laid down and doesn't follow from anything, the way with
the nearest first has four such:

- content, then kind, then nothing, is an order written by hand;
- anywhere, the farthest place there is, is asked with the nearest;
- one neighbour has as good a vote as the two together, which say all it says and
  more;
- content before position isn't which says more. It's which is wanted, and that's
  the diff's.

So, from the start again. **Two nodes share plain facts**: of themselves, kind,
what's written, all under them, the known nodes they hold; of what's round them,
what's before, what's after, what holds them and the way up to it, their own or those
of what holds them. **Each is the other's where it shares all that any other shares
with it, and none shares as much.** No fact's worth more than another and none are
counted: more is only ever all of the same and something besides. Where one shares
some and another shares others, there are two answers, and which is wanted is given
by whoever asks. Known, they're facts for what's round them; and again.

Out of that come, with nothing said of them: between two neighbours before beside
one; the nearest before the far; content and position as two answers where they
differ.

What's not known yet isn't different. Taken so at first, one of a line written twice
was picked. The two trees being each other's to begin with, and what's beside a node
told by what's written in it till it's known, put it right. A step of its own for
what could no longer be overturned was tried, wasn't needed, and is out.

| Left | The nearest first | By facts |
| --- | --- | --- |
| the history | 46,194 | 49,734 |
| of what's matched by content, nothing alike | 29 of 10,067 | 13 of 10,392 |
| the 92 pairs | 134 | 122 |
| Markdown | 9,427 | 11,237 |
| CSS | 1,141 | 1,201 |
| the archive's trees | 125 | 143 |
| scripted, 24 each: put in a call; an `if` round; taken from round | 24, 24, 24 | 38, 41, 39 |
| a line moved elsewhere | 0 | 68 |

On 49 of the unseen files, against the way with the exception: 48,196 left for
44,544, and nothing alike 10 of 3,037 for 56 of 2,826.

**So it's the soundest yet, wrong least, and misses more.** Of 358 matches in a
sixth of the history that only the nearest first makes, some are no loss, `&&` and
`=`, `id` and `"submit"`, and some are, `round` and `round`. A line moved is the
plainest miss: it isn't fit to be built. Not looked into yet; to look at first, a
node whose best is another's best, which then has none, though a second would have
it. JSON wasn't done in the time.

Still laid down by hand in it: which facts there are; that what's there once on each
side and the same all through is matched first; that a node's writing is what's
right under it.

### The facts put rightly

Why a line moved was missed, looked at node by node, wasn't what had been guessed.
Two facts had been put wrongly.

**What's inside.** Each known node held had been a fact of its own, and only those
held directly. A block of fifteen lines, one gone to another block: the one in its
place has fourteen of them, the other the one, so each has what the other hasn't,
and one line moved forbids the block. And `f(path)` made `f(wrap(path))`: `path`
had left `f(…)`, by that, where it's only deeper. Up from a node any height counted,
and down from it only one step. So it's one fact, **how much of what's under the one
is under the other, however deep**.

It's an amount, and the only one there is. It's weighed against no other fact: more
of it is more, and what has more of it and less of another is still a second
answer.

**What's written.** A node's writing had been what's right under it, a choice made by
hand. By it the call `content()` and the name `content` had the same written, where
the one holds the other. Writing's a word's own; of anything bigger it's what's
under it, and words not known yet count there as known nodes do. The choice is gone
and nothing's in its place.

| Left | The nearest first | Facts, at first | Put rightly |
| --- | --- | --- | --- |
| scripted, 24 each: put in a call; an `if` round; taken from round | 24, 24, 24 | 38, 41, 39 | 24, 24, 24 |
| a line moved elsewhere | 0 | 68 | 8 |
| the 92 pairs | 134 | 122 | 116 |
| the archive's trees, 109 by size alone | 125 | 143 | 113 |
| JSON | 2,358 | not done | 2,424 |
| CSS | 1,141 | 1,201 | 1,195 |
| Markdown | 9,427 | 11,237 | 11,119 |
| the history | 46,194 | 49,734 | 49,676 |
| by content there, nothing alike | 29 of 10,067 | 13 of 10,392 | 32 of 12,631 |
| by position there, something alike | 3,177 | 2,453 | 77 of 2,173 |

The two sorts of match now nearly are what they're called.

**Tried and not kept**: how much of all that's under the two is under both, since what's
bigger holds more by being so. The argument seemed good. A line moved left 6 for 8,
and the rest was the same or a little worse.

**Not known: whether what's left on real code is missed or rightly left.** By the
nearest first some 1,700 more were matched of what changed in the history, and on
the unseen releases the way with the exception leaves less in 29 files of 49 and
more in 2. Of those seen, some are `id` for `"submit"` and some are
`round` for `round`. No figure here tells the one from the other. Someone looking
would.

Laid down by hand still: which facts there are; what's beside being only the next
one along; that a node and a word count one each; that what's there once on each
side and the same is matched first, and the biggest first. And it's slow, 66 to 88
ms a file, half a second where edits are crowded.

### What was laid down by hand, each tried without

A choice isn't overfitting where its reason can be given without a result. So of
each: what's the reason, and is it still there with the choice taken out?

**Beside was only the next one along**, and that told by what's written in it where
it wasn't known. Up goes to the nearest known holder and down takes in all that's
known, so beside is now **the nearest known sibling, and how many lie between**; one
that's gone to another holder isn't beside any more. What's written in one not known
isn't asked. The pairs leave 134 for 116, and of those looked at the more are
guesses no longer made: `load(first)` made `load(second)` and `load(third)` had one
picked, and of `save(draft)` written twice part of each copy had been matched.

**The very same matched first** had been called only quicker. It wasn't: without it
six pairs came out otherwise, things traded coming apart, the name with its content
and the brackets beside it by position. Content and position had been asked at once
from the first round, and they aren't as ready. What a node is of itself is there
from the start; what's round it is only as good as what's known by then. So
**position waits till content says no more**. With that, none of the pairs comes out
otherwise without the first step, and it's only quicker, 16 ms for 63 on small
files.

**The finer facts.** That two are the very same is needed, once the first step no
longer stands in for it. That what's beside, and the way up, are of the two
themselves and not of what holds them is how far up it was looked for, as the number
between is how far along: without those a line written twice leaves 67 for 39, and
half the history 2% more. Kept, with that as the reason.

**The biggest first**: the pairs and the small files the same without it, but in 2
real files which side was gone over first told. Kept: a whole before its parts.

**How much of all under the two is under both**, tried again in place of the very
same: no better this time either.

| | Before | Now |
| --- | --- | --- |
| the history, left | 49,676 | 49,696 |
| by content, nothing alike | 32 of 12,631 | 29 of 12,230 |
| unseen releases, 49 files: left | 47,746 | 48,068 |
| by content, nothing alike | 27 of 4,207 | 15 of 4,198 |
| Markdown, JSON, CSS | 11,119, 2,424, 1,195 | 11,361, 2,550, 1,191 |
| the archive's trees | 113 | 127 |
| scripted, a kind each | | the same, a line written twice 39 for 49 |

About as much left, and more of what's doubtful said to be so. Sides traded, the
same in all.

Laid down still: that a node and a word count one each. And which is wanted where
content and position differ, content unless asked otherwise.

### Judged, the first time

22 places in real code, picked at random and judged with nothing said of which way
said what: 18 of the 1,462 where the nearest first and the facts differ, and 4 where
both match alike what's changed.

| | Right | Wrong | Not to be told |
| --- | --- | --- | --- |
| the nearest first | 10 | 10 | 2 |
| by facts | 14 | 6 | 2 |
| both, where they agree | 4 | 0 | 0 |

Few, so a sense and not a measure. Of the 11 only the nearest first had matched, 5
belong together and 6 don't: about half of what the facts leave is rightly left.
Two `element`s don't belong together for being one word.

The facts' six, and the two not to be told:

- **One matched that shouldn't be**: `const file` and the parameter `file: string`.
- **Five not matched.** In four the one judged right was among those it had left, and
  something else shared what that one didn't.
  - `"items"`: another `"items"` shares exactly as much, and the judge said so too.
  - `mark$` made `own$`: right by its place, and three other `mark$` are there by what's
    written. Which of the three can't be told, and that silenced the place, which
    could.
  - an entry made one that's built for many: its place, a level down, and others like
    it beside. Judged yes, and odd.
  - `above` made `nearest`: its best, and not that one's best. Judged kinda, maybe.
  - `6` made `"INSERT"`: its best was `"REMOVE"`.
- **Two claimed that can't be told.** `choice`, there twice, was given in the first
  round to the one whose neighbour happened to be known by then.

So two faults that are the idea's and no case's: **a question that comes to several
silences the other question, which comes to one**; and **what's claimed in a round is
claimed on what's known in it**, though the next would have shown it a tie.

### The two faults

The judgements are a best effort on code that isn't easy to read, and a sense only.
The two faults show in how it decides, whoever's right of any one of them, so what
was changed is held to something that needs no judge: **of each match not of the very
same, when all that will be known is, does anyone still open share as much, or more?**
Then it was claimed too soon.

- **Claimed too soon.** Position waited till content said no more, but not inside
  content's own step: where what they are came down to several, what's round them
  picked at once, on what happened to be known. Now what a node is of itself is
  first asked by itself; then, of those it comes down to, what's round them picks;
  then all together. **Content narrows, position picks among those**, and not before
  content's done all it can alone.
- **One question silencing the other.** Of what's left, the other question is asked
  by itself and told as what it is, no match: what's in its place. It isn't built on.
  `mark$` has none, and in its place is `own$`.

| | Before | Now |
| --- | --- | --- |
| claimed too soon, in the history | 281 of 14,248 | 182 of 13,971 |
| left, in the history | 49,696 | 50,670 |
| the pairs; the archive's trees | 138; 127 | 136; 123 |
| unseen releases, 49 files | 48,068 | 47,964 |
| Markdown; CSS | 11,361; 1,191 | 11,415; 1,203 |
| scripted, a kind each | | the same, a line written twice 67 for 39 |

A third fewer, and not none. JSON wasn't done in the time. Of 6,789 originals'
nodes left in the history 667 have something plainly in their place.

Tried and not kept: content never helped by position, which broke what's plain, `x`
in `f(x)` made `f(extra, x)`; and position's claims held back while more could be
learnt, which changed nothing.

### On strangers' code

All that had been chosen was chosen looking at this project's history. So 100
changed files each of two projects never looked at, `preact` and `express`, spread
over their histories: 568,014 nodes, 8,010 left by size alone.

| | Left | By content, nothing alike | Claimed too soon |
| --- | --- | --- | --- |
| the nearest first | 9,196 | 3 of 3,150 | |
| facts put rightly | 9,920 | 2 of 3,690 | 0.6% |
| + beside, the nearest known | 9,826 | 7 of 3,680 | 0.9% |
| + position waits | 10,086 | 4 of 3,580 | 0.9% |
| + content narrows, position picks | 10,368 | 2 of 3,535 | 0.6% |
| the last without what's beside it itself; without the way up | 10,456; 10,348 | 1; 3 | 0.6%; 0.6% |
| bare: no finer facts, nothing waits | 10,226 | 5 of 3,561 | 1.0% |

- **The idea carries over.** Facts shared, each the other's where it shares all that
  any other does and more, and again: hardly a match by content with nothing alike,
  and little left past what size alone leaves.
- **The last three steps don't.** Claims made too soon went from 2.0% to 1.3% on this
  project's history, and from 0.6% to 0.6% here, with 450 more left. What was seen
  was this history.
- **The finer facts** make no difference to speak of here, nor in the pairs.

What hadn't been said, or not so plainly:

- With no order and no votes, it had been. An order's back since: content, then
  position among those, then all.
- That what a node is of itself is there from the start isn't quite so. What's
  inside it counts nodes matched, and those grow by the round as what's round it does.
- That two are of one kind isn't enough for content to speak. Laid down.
- Of ideas argued as well as those kept, some were let go for not scoring. That's
  choosing by the figures, however good the reasons of what was kept.

So what's to be held to: the bare idea, and nothing beside it that doesn't show on
code nobody chose it on. The two projects have been looked at once now.

### The shortest telling

Back to the bare form: kind, what's written, all under them the same, how much of
what's under, what's before, what's after, what holds them; each the other's where
nobody shares as much; again. One preference, content where content and position
differ.

**A ruler that isn't half a one.** What's left and what's falsely matched had been
counted apart, and by either alone something plainly wrong does well. One figure has
both: **how short one tree can be told to whoever has the other, given who's who**. A
match missed is told over again; one made falsely has all it differs by to be told.
Told node by node: the next one, as expected; not that one; one from elsewhere, and
which; a new one, and what it is; no more. What each costs is by how often it's told
in that telling, and a word there isn't yet is spelled. Both ways about, added.
Written once and not changed for what it gave. Other fields call it the **minimum
description length**.

| 200 files of `preact` and `express` | Bits |
| --- | --- |
| nothing matched | 5,076,560 |
| first with first, second with second | 5,835,875 |
| with all that had been added | 231,361 |
| bare | 230,336 |
| the nearest first | 229,047 |

- **Bare is better than with all that was added**, by what knows of neither. The
  nearest first is a little shorter still: shorter in 25 files, bare in 27, as long
  in 148.
- **The one preference comes out of it.** Position before content, 235,361, and
  neither, 246,892; content shorter in 30 files and position in 6. In a third of
  this project's history, 40 and 4.

**As the principle itself.** From any who's who, one pair joined or parted at a time
for as long as it's told shorter, and nothing else deciding; on the 72 smaller
files. From bare, 63 couldn't be shortened, and all together went from 26,881 bits
to 26,483. From bare and from the nearest first it came to as short in 65. Two
principles with nothing in common, and nearly the same who's who.

What it adds is worth having: an address written out and the constant put in its
place are matched, which no encoding or fact here does. And it's not to be had
whole: `log(job)` made `log(trim(job))` it tells shorter with `job` new, a common
word being cheaper to say again than to point to. Short to tell and the same thing
aren't quite one. Each try tells everything over, so it's for small files as it is,
and it looks one change ahead.

Laid down in it: what sort of thing can be told, and that both ways are added.

### How much of it is the principle, and how much what finds it

That the shortest telling could hardly better the facts' who's who had been seen
starting from it, and what starts there is bound to end near. So again, given only
the pieces that are the very same and there once, and never shown the facts'
answer; 57 small files of the two projects, and only what's in dispute counted.

- **Where both match a node they match it to the same: 283 of 284.** That much is the
  principles'.
- **By itself it finds a third of them.** 650 the facts match it never comes to, and
  it stops at 25,791 bits where the facts' telling is 15,554. One change at a time
  goes nowhere where only several together tell shorter. Encodings looked up, and
  what's matched a landmark for the next, is what gets there: that's the
  mechanism's.

### The fewest that share as much

One preference was left laid down, content where content and position differ. The
figures bear it out, and it's a rule put in all the same.

Each had been the other's where it shares all that any other does, and more. Put
another way, nobody shares as much with it but that one. So count them: **of each it
might be, how many share at least as much with it; it's the one of which that's
fewest.** The fewer do, the less it's chance. Where it's one alone that's what was
there before, a case of it now. Nothing's weighed: what's counted is nodes, and by
what they share, whatever it is. `mark$` shares its writing with three and its place
with one.

Said before it was run: it would settle such, and not a true tie, each alone in what
it shares.

| Bits | Before, content first | No preference | By the fewest, content first | No preference |
| --- | --- | --- | --- | --- |
| `preact` and `express` | 230,336 | 246,892 | 230,205 | 232,027 |
| a third of this history | 393,074 | 412,306 | 391,504 | 400,749 |

- Shorter in all four, on strangers' code too.
- **What the preference was worth is a ninth of what it was** on strangers' code,
  16,556 bits to 1,822, and half here, 19,232 to 9,245. What's left of it is true
  ties, two answers, and which is wanted is the diff's.
- A line moved elsewhere, 8 left of 24 till now, leaves none. It hadn't been aimed
  at. The other scripted edits and the pairs are as in the bare form.

The two projects have been run on several times by now, and aren't unseen any more.

### What's in its place isn't a match, and words known as nodes are

How many matches are wrong had not been asked of the newest. On `preact` and
`express`, 279,036 matches, 276,081 the very same; of 24 read by content with
something alike none wrong, of 28 by position 4 plainly and 6 perhaps. So what the
position question gives isn't called a match any more. The archive had said why
(`IDENTITY.md`): **an atom persists only as itself, what's made of parts persists
through changes to them**; a word made another word is a place kept and what's in
it changed. It's a landmark still for what's beside it, and says nothing of what
holds it having the same inside.

And from there too: `price` made `cost` at every place is one thing, not five
chances. Only nodes had been known. **Words can be**: one that had another put in
its stead wherever it was replaced, more than once, and that other put for no other,
is known as that other, and counts as the same written from then on. A word's known
by its places as a place is by its words. No language comes into it.

On `fastify` and `zustand`, never looked at, 129 files, all versions on the same:

| Bits | Content first | No preference |
| --- | --- | --- |
| nothing matched | 2,524,811 | |
| bare | 196,241 | 206,414 |
| the fewest that share as much | 194,923 | 201,976 |
| and a place isn't a match | 195,154 | 202,051 |
| and words known | 195,427 | 202,051 |

- **The fewest holds up**, a little shorter again. **What it saves of the preference
  doesn't, not as said**: a third here, where on the first two it was eight ninths.
- The other two make it a little longer to tell. The one follows from what a match
  is. The other the ruler can't see the good of: it tells each change of a word by
  itself, however often it's the same.
- Words it came to by itself: `teardown` `after`, `portReg` `PORT_REGEX`, `status`
  `statusCode`, `a` `args`, `f` `fn`. And `Promise` `R`, which is wrong, and a blank
  for a blank, which is nothing.
- Read there, by the one who made it: of 40 changed and matched with something alike,
  1 wrong, two tests' blocks alike in how they begin; of 24 with nothing alike, now
  mostly words known, 2 wrong, 4 perhaps, 2 blank. Another as good for 66 of 6,164.
  Some 2 or 3 in a hundred of what's changed, then, and 243 told as what's in its
  place.

Laid down in it: more than once. Once is only a place.

### No match without something to show for it

Matches that are wrong are to be none. Reading some tells of a few in a hundred and
never of none, so a test where each is known: **a real file, some of its statements
taken out and in their stead as many from another project, of the same kind.** What
went out can be nothing of what came in, what stayed is itself, and any match
otherwise is wrong. 95 files, 10,073 nodes out, 124,329 staying.

| | Wrong | Right, of what stayed | Told as in its place |
| --- | --- | --- | --- |
| bare | 1,147 | 124,299 | |
| the fewest that share as much | 1,429 | 124,319 | |
| and a place isn't a match, words known | 306 | 123,906 | 1,439 |
| and more like it than anything apart from it is | 43 | 122,437 | 3,043 |
| and nothing apart from it has all the two share | 69 | 122,891 | 2,557 |

**All but one or two are one fault: elimination.** What went out and what came in
are both left over, in one place, and nobody fits better since nobody else is left.
To be the last there is shows nothing. By the fewest it's worse than bare, which
the ruler hadn't told: it takes telling a thing as another for cheaper than telling
it new.

What would show something is to be set against what's surely not it, and there's
plenty: **every other node of its own file is another node.** What two share has to
be more than either shares with those, or be what none of those has all of. No bar's
laid down, each file is its own. The second is what the facts go by already, shares
all that any other does. A word by itself shows nothing: it's matched where what
holds it is, and it's there once in it.

- **What's left is what's said everywhere**, 9 places by the first: `for (let i = 0;
  …)` where a file has one such, `document.createElement`, `try` with `catch (e)`.
  In one file there's nothing to show how common they are. Read cold, some would be
  called the same thing changed. And a call there twice, one taken out, given to the
  other.
- **It costs**, on 129 files really changed: 2,370 changed and matched, 1,559 by the
  first, 2,025 by the second; the rest told as in its place, and many of them were
  right. `expectAssignable(errorCodes.FST_ERR_…)` made `expect(errorCodes.FST_ERR_…)`
  is lost by the first, its neighbours being so like it, and not by the second: none
  has that name. Told a little longer, 196,874 and 196,870 bits for 195,427.
- The scripted edits, by the first: 26 and 27 for 24 in three kinds, a value changed
  2 for 0.

To none, from one file and its other side, it doesn't come. What isn't in them is
how common a thing is beyond them.

### Against as well as for, and not till the end

It has to do with the two snippets alone. Somebody looking at them would seldom be
wrong, so what does looking do that this didn't?

**Three things had been left out.**

- **What tells against.** Only what two share had ever been asked, never what they
  don't. Of two loops `i`, `0` and `length` are shared, and all that made the one
  itself is gone. So: **does more of what makes it itself stay than go?** What's
  shared shows something only where nothing else in what holds it has it. What's
  gone tells against whoever else has it, since the same thing would have it still.
  Either way about will do, what's grown or shrunk being itself still, and each has
  to have something of its own in the other: of two alike and one gone, neither has.
- **Nobody.** Each had been given to the best there was, and that there's none had
  not been among what it might be.
- **What holds it.** **A match hangs from a match**, on the one side or the other, up
  to the file. What's in a thing that's gone went with it.

**And it's not said till the end.** Till now what was matched in a round was matched
for good. Now what the rounds come to is only proposed, and stands as a landmark for
what's round it. At the end each is judged from nothing but the two files being each
other's, down from there. How it was come by doesn't count.

Another project's code put in for a file's own, three times over 284 files, 30,448
nodes out:

| | Wrong | Changed and matched, 129 files really changed |
| --- | --- | --- |
| before | 872 | 2,370 |
| more stays than goes, told at the end | 46, on the first third | 2,003 |
| and hangs from a match | 0 on the first third, 22 on the other two | 1,980 |
| and what's gone tells against whoever has it | 12, in 2 places | 1,706 |

The cuts of the first third in the second and third row and in the last aren't the
same. None was wrong where it had been shaped, and 22 where it hadn't: so none is
said of what it's been looked at on.

The two places: a loop over `i` again, and `const unmount = vi.fn()` out and
`const onRehydrateStorageSpy = vi.fn()` in. The second is what a name changed looks
like, whole: from the two snippets it's one as much as the other.

**What it costs**: 28 in a hundred of what's changed and was matched, and 6 of what
stayed as it was, are told as in their place or as the same text and not as a match.
Much of that is right. The very same piece isn't a match where what holds it
couldn't be shown to be: the next thing to put right.

Laid down in it: more stays than goes, the even between two things it could be.

### Wrong by structure, and wrong by meaning

What had been counted wrong was wrong by where it came from: a piece of another
project's can't be what became of this one's. That's meaning, and this is
structure's layer. `const unmount = vi.fn()` and `const onRehydrateStorageSpy =
vi.fn()` in its place are each other's counterparts, whatever they're for. **A
counterpart is wrong by structure where something else would do as well or
better**, and that asks nothing of where it came from. Of 3,798 of what's changed and
given a counterpart, 81. Those are chances taken, and to be told as not to be told.
From the one tree to the other and back it's the same in all 94 files.

So the verdict at the end isn't this layer's. What it goes by is, told as facts and
left at that: **of each two, what's shared, what's gone and what's new**, the old
one's words seen from the new and the new one's from the old.

| Counterparts, with something in them | Another project's, put in for it | Itself, changed inside | Really changed, two projects |
| --- | --- | --- | --- |
| all there on both sides | 1 | | 220 |
| all the old stayed, some new | 1 | 282 | 567 |
| some gone, nothing new | 2 | | 219 |
| some gone, some new, more shared than either | 4 | 1,007 | 489 |
| more shared, from one side only | 2 | 168 | 271 |
| more gone and new than shared | 141 | 117 | 93 |
| nothing shared | 661 | 19 | 50 |
| | 812 | 1,593 | 1,909 |

The last two rows have 802 of the 812 that have nothing to do with each other, and
143 of 1,909 really changed. Nothing's judged for it to come out so, and nothing's
thrown away: what's in them is still what's in its place. Which row is still the
same thing is for a layer that has to do with meaning.

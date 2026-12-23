# Where it differs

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

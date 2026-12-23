# Orientation

Two trees, before and after: what's still here, what's new, what's gone.
Started again from round 0, 2026-12-22, when the structural diff kept asking
one rule three questions: what's still here; what to show where it changed
order; what changed inside it. This is the first alone, and comes before the
others.

The user: "maybe are goal should be to identify whats truly new or removed...
and then get into more nuanced orientations/anchorings/mappings of change
contents".

## What it is, and isn't

- By text and structure only. What a name means, what's really the same thing,
  is downstream, the semantic binary's: identity.
- Nothing of how a change is shown. Something moved is still here.
- On trees, every node answered for: the tree says what a match may carry up
  to. It's the way, not the evidence: that two calls have one shape says
  little.
- Bottom up, to try: "we anchor on tokens deep in the tree maybe and go from
  there", as with a fingerprint, by the details few others have.
- One step over and over, no cases of its own for lists, moves or commas, if
  it can be had: the strongest evidence left is matched, and spreads as far as
  it carries; what's never matched is new or gone.

None of that's a rule yet. The rounds say what is.

## Words

The field's own, where there are any: a **matching**, or mapping, is what's
decided here, kept apart from the edit script made from it; an **anchor**, a
match that others are worked out from. Falleri and others' GumTree has
anchors, then what holds enough of them; Cobéna and others' XyDiff goes bottom
up, a large match carried to the root and a small one perhaps not even to its
parent.

Of going over a tree: **post-order**, children before their parent, down the
first path to its end and back up, is one way from the bottom up; **reverse
level-order**, the deepest level first wherever it is, then the one above,
another. Moving from where you are, up, down, left or right, is a **cursor**,
or zipper. Out from an anchor while it matches is **seed and extend**.

## What's here

- `orientation/Case_Orientation.ts`: a case. Two snippets, the tree each is
  read as, and which nodes of the one are still here in the other. That's all
  it says: a node with no match is gone or new, and a token is still here
  where its text is in its node's match.
- `orientation/seals.ts`: where it's got to, as steps, nothing in it agreed.
  What's beyond question the same is sealed, and what's left is in the gaps
  between: "identifying unquestioned stability and trying to narrow in on the
  zones of change". From the bottom up: each piece says which parent
  its own has on the other side, and a parent's own is the one most of its
  children say. A gap says what it is by what's on its two sides, and
  whether a thing somewhere else is the same one is downstream's to say.
- `orientation/walk.ts`: the user's first idea of it, as steps, to be looked at and
  talked over, nothing in it agreed. A root for each different token, linked
  to every place it's in; from there up to what holds each, and down into what
  else that holds, till one before and one after are alone together.
- `orientation/spread.ts`: another, beside it, as little agreed. An anchor,
  a token once on each side; from it sideways along its siblings while
  they're the same, then up to the parent, and sideways again.
- `orientation/walker/`, `bun run walk`, port 3012, also through code-server
  at `/proxy/3012/`: any two snippets walked a step at a time, any of the ways, the
  page's address holding them and the step.
- `orientation/rounds/`, ignored by git, judged in the judge, its target
  Orientation; `orientation/cases/`, what they settle, none yet.

## What the trials before it showed

On the ninety-two structural cases and a few more
(`legacy-archive-diff/README.md`): what's in common tells nothing where it's
in everything else too. Ten functions, one put in and one taken out, were
forty changes by how much each two shared, and two by the words only those two
did. And one word alone is weak: `size: 1` and `rate: 1` share a 1.

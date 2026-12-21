# Prose: nlcst's shape, read by Unicode

The words inside code, a comment's and a string's, and Markdown's from phase
2: what their trees are, judged in the variant rounds against nlcst, the
prose tree of unist's family (FOUNDING.md). Agreed in discussion where it
says so; the rest is open, for rounds.

## nlcst's shape

Each node and what may stand in it, from nlcst's specification:

| Node | Its children |
| --- | --- |
| Paragraph | Sentence, Source, WhiteSpace |
| Sentence | Word, Punctuation, Symbol, Source, WhiteSpace |
| Word | Text, Punctuation, Symbol, Source |

- **Paragraph:** a unit of discourse on one point.
- **Sentence:** grammatically linked words, in principle a complete thought.
- **Word:** the smallest element that may be uttered on its own.
- **Punctuation:** marks that aid reading, a full stop, a comma, a quote.
- **Symbol:** signs that are neither letters, digits nor punctuation, `+`,
  `©`, an emoji.
- **Source:** something written into the text that isn't language, a link,
  a piece of code.
- **WhiteSpace:** none in our trees; the spaces between nodes belong to none.

What can stand beside a node in its parent's template is as much its shape
as its own parts: a sentence's siblings in a paragraph are other sentences
and Source, not sentences alone.

## Settled

By variants rounds 15 and 16, each entry one template across the round's
frames:

| Entry | Template |
| --- | --- |
| Prose | its sentences, and Source beside them: `( sentences \| sources )+` |
| Sentence | `( words \| marks \| symbols \| sources )+`, a mark at its end or not |
| Punctuation | any of Unicode's punctuation, chosen: `/\p{P}/` |
| Symbol | any of Unicode's symbols, chosen: `/\p{S}/` |
| Source | a literal, bare, a link, or in backticks, code |
| Word | one token, a mark inside it its spelling |

- **A sentence's words and marks, each a node** (round 15): the full stop
  as much the sentence's part as a word is.
- **What stands beside a sentence** (round 16): in the text, a Source, a
  link; in a sentence, beside words and marks, a Symbol, `🎉` `+`, and a
  Source, code in backticks.
- **Unicode's marks are marks:** `—`, `…`, `« »`, each a Punctuation, the
  Cyrillic round them words.
- **One Punctuation:** which mark it is, its text; not a variant a mark, nor
  a variant a Unicode category.
- **A word joined inside is one word:** `Don't`, `Don’t`, `read-only`, one
  token, not nlcst's text, mark, text.
- **A string's text holds a sentence,** `"File saved."`, and so does a
  label's, `"Unsaved changes"`, its mark missing: one rule for any text.

Every settled tree and tree diff was redrawn so: a text's words and marks
into one sentence, each mark a Punctuation node; a mark replaced, `.` made
`!`, now the kept Punctuation's token replaced, as a string's quote is.

## Unicode

Agreed in discussion, 20 December 2026, in three steps.

1. **No span cuts a visible character.** A character as a reader sees it,
   Unicode's grapheme cluster, may be several code points: `é` written as
   `e` and an accent, `👍🏽`, a flag. Its bounds are Unicode's text
   segmentation's (UAX #29), by rule, no dictionary. A span cutting one is
   wrong, whatever else is right.
2. **Words, marks and symbols by Unicode's character classes.** A word is
   letters, digits and combining marks of any script; a mark, what Unicode
   calls punctuation, `’ — … « » ¿ 。` with `. , !`; a symbol, what it calls
   a symbol, `+ © €` and emoji. nlcst's own parser reads them so. The
   eleven ASCII marks the description lists now are English punctuation,
   not the core's: they go.
3. **Languages written without spaces between words,** Chinese, Japanese,
   Thai: not yet. Their words are found by a dictionary, Unicode's
   segmentation through ICU, `Intl.Segmenter` in JavaScript, and the
   dictionary changes between versions, where a diff must read the same two
   trees the same way every time. Until a round decides otherwise, a run of
   such text stays one piece: honest, coarse.

Unicode's classes and its segmentation rules change a little with its
versions; the version is the runtime's, and the suite's cases catch a
change.

What it bears on:

- **A mark's token:** a choice of fixed texts can't list Unicode's
  punctuation; a template's syntax element held to a pattern can, `/\p{P}/`,
  its text chosen.
- **A word's token:** open now, any text; a rule, letters, digits and
  combining marks of any script, joined inside by an apostrophe or a hyphen,
  proposed in a round.

## Open, for rounds

1. **Paragraphs:** a comment's text holding sentences, or paragraphs holding
   them, as a block comment's blank line parts them.
2. **Where one sentence ends:** a full stop after an abbreviation, `e.g.`,
   a number, `1.5`.
3. **Code without backticks:** `Calls save() first.`, only its brackets
   telling it from words.
4. **A word's rule:** what a word may hold, and what joins it inside.
5. **Case:** a word's identity folded where case is its position's, a
   sentence's first word (FOUNDING.md).

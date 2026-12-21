// plain text's variants, as far as the tree cases have needed them; each its
// template
import type { _Description_Language_ } from "../Variant_Tree.ts"
import { syntax, says, slot, choice, syntaxEach, zeroOrMore, oneOrMore, carried } from "../templates.ts"

export { DESCRIPTION__TEXT }

const MARK = [".", ",", "!", "?", ":", ";", "-"] as const

const DESCRIPTION__TEXT: _Description_Language_ = {
  language$: ["TEXT"],
  variant$: [
    { variant: "Paragraph", template: [oneOrMore(slot("sentences"))] },
    { variant: "Sentence", template: [oneOrMore(choice(slot("words"), ...syntaxEach(...MARK)))] },
    { variant: "Quotation", template: [syntax("\"", "“"), zeroOrMore(choice(slot("words"), ...syntaxEach(...MARK))), syntax("\"", "”")] },
    { variant: "Word", template: [says("WORD")] }
  ],
  base$: [],
  axis$: [],
  token$: [],
  region$: [],
  declaration$: [],
  use$: [],
  standing$: ["Paragraph", "Sentence", "Quotation", "Word"].map(carried)
}

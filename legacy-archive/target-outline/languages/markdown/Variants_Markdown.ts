// Markdown's variants, as far as the tree cases have needed them, named as
// mdast names them, Word as plain text's; each its template
import type { _Description_Language_ } from "../Variant_Tree.ts"
import { syntax, says, slot, choice, syntaxEach, zeroOrMore, oneOrMore, carried } from "../templates.ts"

export { DESCRIPTION__MARKDOWN }

const DESCRIPTION__MARKDOWN: _Description_Language_ = {
  language$: ["MARKDOWN"],
  variant$: [
    { variant: "root", template: [zeroOrMore(slot("children"))] },
    { variant: "list", template: [oneOrMore(slot("items"))] },
    { variant: "listItem", template: [syntax("-", "*", "+"), oneOrMore(slot("content"))] },
    { variant: "paragraph", template: [oneOrMore(choice(slot("words"), ...syntaxEach(".", ",", "!", "?", ":", ";")))] },
    { variant: "Word", template: [says("WORD")] }
  ],
  base$: [],
  axis$: [],
  token$: [],
  region$: [],
  declaration$: [],
  use$: [],
  standing$: ["root", "list", "listItem", "paragraph", "Word"].map(carried)
}

// A skeleton's pieces filed by what they are, so that a piece of another
// skeleton is found in this one by one look, however long either is.
//
// A piece is a node and all that's under it, one stretch of the row. The row's
// the only one there is: what's filed is where each piece starts, by its codes
// as text, a view into the row's own text and not a copy. One entry a node, so
// it grows as the row does.
//
// A node with none under it isn't filed. It would be found nearly everywhere,
// which says nothing: a name by itself is a third of all there is in a file.

import { END, hasList } from "./codes.ts"
import { endOf, type _Skeleton_ } from "./skeleton.ts"

export {
  filePieces,
  findPiece,
  type _Filed_Pieces_,
  type _Found_Piece_
}

// by a piece's codes as text, where the first like it starts; and by where one
// starts, where the next like it does. A list for each would take twice the
// room, most pieces being the only one like it
interface _Filed_Pieces_ {
  first: Map<string, number>
  next: Int32Array
}

// where there's no next one
const NONE = -1

// where a piece is in the skeleton filed, nowhere if there's none; or that it's
// of those that aren't filed, there or not
type _Found_Piece_ =
  | { kind: "FILED", start$: Array<number> }
  | { kind: "NOT_FILED" }

function filePieces(skeleton: _Skeleton_): _Filed_Pieces_ {
  const text = textOf(skeleton), filed: _Filed_Pieces_ = { first: new Map(), next: new Int32Array(skeleton.length).fill(NONE) }, end$: Array<number> = []
  // from the end back, so that what's filed already is what comes after; a list
  // that opens is the last one whose end was passed
  for (let at = skeleton.length - 1; at >= 0; at--) {
    const code = skeleton[at]!
    if (code === END) end$.push(at + 1)
    else if (hasList(code)) fileOne(at, end$.pop()!, skeleton, text, filed)
  }
  return filed
}

function fileOne(start: number, end: number, skeleton: _Skeleton_, text: string, { first, next }: _Filed_Pieces_): void {
  if (hasUnder(skeleton, start)) {
    const codes = text.slice(start, end)
    next[start] = first.get(codes) ?? NONE
    first.set(codes, start)
  }
}

// where the piece that starts at a place in one skeleton is in the one filed
function findPiece(filed: _Filed_Pieces_, skeleton: _Skeleton_, start: number): _Found_Piece_ {
  return hasUnder(skeleton, start)
    ? { kind: "FILED", start$: listFrom(filed, filed.first.get(textOf(skeleton.subarray(start, endOf(skeleton, start)))) ?? NONE) }
    : { kind: "NOT_FILED" }
}

// a place, and each after it that's like it, in order
function listFrom({ next }: _Filed_Pieces_, first: number): Array<number> {
  const start$: Array<number> = []
  for (let start = first; start !== NONE; start = next[start]!) start$.push(start)
  return start$
}

// whether the node at a place has any under it
function hasUnder(skeleton: _Skeleton_, start: number): boolean {
  return hasList(skeleton[start]!) && skeleton[start + 1] !== END
}

// a row as text, a character a code; so many at once, a call taking only so many
const AT_ONCE = 8192

function textOf(skeleton: _Skeleton_): string {
  return Array.from({ length: Math.ceil(skeleton.length / AT_ONCE) }, (_, at) => String.fromCharCode(...skeleton.subarray(at * AT_ONCE, (at + 1) * AT_ONCE))).join("")
}

import type { _Language_Case_ } from "../languages/Case_Tree.ts"

export {
  type _Case_SemanticDiff_,
  type _Language_Case_,
  type _Diff_Case_,
  type _REPLACE_Diff_,
  type _PAIR_REPLACE_Diff_,
  type _RESPACE_Diff_,
  type _RESPACE_INSERT_Diff_,
  type _RESPACE_REMOVE_Diff_,
  type _WRAP_Diff_,
  type _UNWRAP_Diff_,
  type _REWRAP_Diff_,
  type _TOKEN_REPLACE_Diff_,
  type _NODE_REPLACE_Diff_,
  type _PAIR_Diff_,
  type _Replace_Diff_,
  type _Driver_Diff_,
  type _MOVE_Diff_,
  type _SWAP_Diff_,
  type _COPY_Diff_,
  type _INSERT_Diff_,
  type _REMOVE_Diff_,
  type _Overlay_Diff_,
  type _Map_Overlay_,
  type _Notch_Diff_,
  type _POINT_Notch_,
  type _BOUNDARY_Notch_
}

interface _Case_SemanticDiff_ {
  title: string
  description: string
  language: _Language_Case_
  snippet_original: string
  snippet_proposal: string
  diff$_target: Array<_Diff_Case_>
  note$: Array<string>
}

type _Diff_Case_ =
  _VerifyUniqueKind_<[
    _REPLACE_Diff_,
    _PAIR_REPLACE_Diff_,
    _RESPACE_Diff_,
    _RESPACE_INSERT_Diff_,
    _RESPACE_REMOVE_Diff_,
    _WRAP_Diff_,
    _UNWRAP_Diff_,
    _REWRAP_Diff_,
    _TOKEN_REPLACE_Diff_,
    _NODE_REPLACE_Diff_,
    _PAIR_Diff_,
    _MOVE_Diff_,
    _SWAP_Diff_,
    _COPY_Diff_,
    _INSERT_Diff_,
    _REMOVE_Diff_
  ]>

interface _REPLACE_Diff_ extends
  _$_Diff_Case_<"REPLACE">,
  _Map_Overlay_ {}

interface _RESPACE_Diff_ extends
  _$_Diff_Case_<"RESPACE">,
  _Map_Overlay_ {}

interface _RESPACE_INSERT_Diff_ extends
  _$_Diff_Case_<"RESPACE_INSERT">,
  _Notch_Original_,
  _Overlay_Proposal_ {}

interface _RESPACE_REMOVE_Diff_ extends
  _$_Diff_Case_<"RESPACE_REMOVE">,
  _Overlay_Original_,
  _Notch_Proposal_ {}

interface _WRAP_Diff_ extends
  _$_Diff_Case_<"WRAP">,
  _Map_Overlay_,
  _Overlay_Core__Proposal_ {}

interface _UNWRAP_Diff_ extends
  _$_Diff_Case_<"UNWRAP">,
  _Map_Overlay_,
  _Overlay_Core__Original_ {}

interface _REWRAP_Diff_ extends
  _$_Diff_Case_<"REWRAP">,
  _Map_Overlay_,
  _Overlay_Core__Original_,
  _Overlay_Core__Proposal_ {}

// tokens replaced, their stretch on each side
interface _TOKEN_REPLACE_Diff_ extends
  _$_Diff_Case_<"TOKEN_REPLACE">,
  _Map_Overlay_ {}

// a node replaced, its stretch on each side, what drove it, and its kept
// pieces that moved, each where it was and where it is
interface _NODE_REPLACE_Diff_ extends
  _$_Diff_Case_<"NODE_REPLACE">,
  _Map_Overlay_ {
  driver$: Array<_Driver_Diff_>
  moved$: Array<_Map_Overlay_>
}

// two replaces that can't happen apart, both of one kind
interface _PAIR_Diff_ extends
  _$_Diff_Case_<"PAIR"> {
  pair: [
    _Replace_Diff_,
    _Replace_Diff_
  ]
}

type _Replace_Diff_ =
  | _TOKEN_REPLACE_Diff_
  | _NODE_REPLACE_Diff_

// a change that drove a node replace
type _Driver_Diff_ =
  | _TOKEN_REPLACE_Diff_
  | _NODE_REPLACE_Diff_
  | _INSERT_Diff_
  | _REMOVE_Diff_
  | _PAIR_Diff_

interface _MOVE_Diff_ extends
  _$_Diff_Case_<"MOVE">,
  _Map_Overlay_ {}

// two stretches replaced together, each half by its own, the two never apart,
// as a string's matched quotes
interface _PAIR_REPLACE_Diff_ extends
  _$_Diff_Case_<"PAIR_REPLACE"> {
  pair_replace: [
    _Map_Overlay_,
    _Map_Overlay_
  ]
}

interface _SWAP_Diff_ extends
  _$_Diff_Case_<"SWAP"> {
  pair_swap: [
    _Map_Overlay_,
    _Map_Overlay_
  ]
}

interface _COPY_Diff_ extends
  _$_Diff_Case_<"COPY">,
  _Overlay_Original_ {
  overlay$_proposal: [
    _Overlay_Diff_,
    _Overlay_Diff_,
    ...Array<_Overlay_Diff_>
  ]
}

interface _INSERT_Diff_ extends
  _$_Diff_Case_<"INSERT">,
  _Notch_Original_,
  _Overlay_Proposal_ {}

interface _REMOVE_Diff_ extends
  _$_Diff_Case_<"REMOVE">,
  _Overlay_Original_,
  _Notch_Proposal_ {}

interface _$_Diff_Case_<__Kind__ extends string> {
  kind: __Kind__
}

interface _Overlay_Diff_ {
  pointStart: number
  expectedText: string
}

interface _Overlay_Original_ {
  overlay_original: _Overlay_Diff_
}

interface _Overlay_Proposal_ {
  overlay_proposal: _Overlay_Diff_
}

interface _Map_Overlay_ extends
  _Overlay_Original_,
  _Overlay_Proposal_ {}

interface _Overlay_Core__Original_ {
  overlay$_core__original: [
    _Overlay_Diff_,
    ...Array<_Overlay_Diff_>
  ]
}

interface _Overlay_Core__Proposal_ {
  overlay$_core__proposal: [
    _Overlay_Diff_,
    ...Array<_Overlay_Diff_>
  ]
}

type _Notch_Diff_ =
  _VerifyUniqueKind_<[
    _POINT_Notch_,
    _BOUNDARY_Notch_
  ]>

interface _POINT_Notch_ extends
  _$_Notch_Diff_<"POINT"> {}

interface _BOUNDARY_Notch_ extends
  _$_Notch_Diff_<"BOUNDARY"> {}

interface _$_Notch_Diff_<__Kind__ extends string> {
  kind: __Kind__
  point: number
}

interface _Notch_Original_ {
  notch_original: _Notch_Diff_
}

interface _Notch_Proposal_ {
  notch_proposal: _Notch_Diff_
}

type _VerifyUniqueKind_<
  __TupleSet__ extends Array<{ kind: string }> & _RejectRepeatedKind_<__TupleSet__>
> =
  __TupleSet__[number]

type _RejectRepeatedKind_<__TupleSet__> =
  _FindRepeatedKind_<__TupleSet__> extends never
    ? unknown
    : `kind ${_FindRepeatedKind_<__TupleSet__> & string} is repeated`

type _FindRepeatedKind_<
  __TupleSet__,
  __Kind_Existing__ = never
> =
  __TupleSet__ extends [{ kind: infer __kind_current__ }, ...infer __tupleSet_next__]
    ? __kind_current__ extends __Kind_Existing__
      ? __kind_current__
      : _FindRepeatedKind_<
          __tupleSet_next__,
          __kind_current__ | __Kind_Existing__
        >
    : never

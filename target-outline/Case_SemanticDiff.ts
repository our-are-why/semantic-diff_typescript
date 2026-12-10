export {
  type _Case_SemanticDiff_,
  type _Language_Case_,
  type _Diff_Case_,
  type _REPLACE_Diff_,
  type _WRAP_Diff_,
  type _UNWRAP_Diff_,
  type _REWRAP_Diff_,
  type _MOVE_Diff_,
  type _SWAP_Diff_,
  type _INSERT_Diff_,
  type _REMOVE_Diff_,
  type _Overlay_Diff_
}

interface _Case_SemanticDiff_ {
  title: string
  description: string
  language: _Language_Case_
  snippet_original: string
  snippet_proposed: string
  diff$_target: Array<_Diff_Case_>
  note$: Array<string>
}

type _Language_Case_ =
  | "JAVASCRIPT"
  | "TYPESCRIPT"

type _Diff_Case_ =
  _VerifyUniqueKind_<[
    _REPLACE_Diff_,
    _WRAP_Diff_,
    _UNWRAP_Diff_,
    _REWRAP_Diff_,
    _MOVE_Diff_,
    _SWAP_Diff_,
    _INSERT_Diff_,
    _REMOVE_Diff_
  ]>

interface _REPLACE_Diff_ extends
  _$_Diff_Case_<0>,
  _Map_Overlay_ {}

interface _WRAP_Diff_ extends
  _$_Diff_Case_<1>,
  _Map_Overlay_ {}

interface _UNWRAP_Diff_ extends
  _$_Diff_Case_<2>,
  _Map_Overlay_ {}

interface _REWRAP_Diff_ extends
  _$_Diff_Case_<3>,
  _Map_Overlay_ {}

interface _MOVE_Diff_ extends
  _$_Diff_Case_<4>,
  _Map_Overlay_ {}

interface _SWAP_Diff_ extends
  _$_Diff_Case_<5> {
  pair_swap: [
    _Map_Overlay_,
    _Map_Overlay_
  ]
}

interface _INSERT_Diff_ extends
  _$_Diff_Case_<6>,
  _Proposed_Overlay_ {}

interface _REMOVE_Diff_ extends
  _$_Diff_Case_<7>,
  _Original_Overlay_ {}

interface _$_Diff_Case_<__Kind__ extends number> {
  kind: __Kind__
}

interface _Overlay_Diff_ {
  pointStart: number
  expectedText: string
}

interface _Original_Overlay_ {
  overlay_original: _Overlay_Diff_
}

interface _Proposed_Overlay_ {
  overlay_proposed: _Overlay_Diff_
}

interface _Map_Overlay_ extends
  _Original_Overlay_,
  _Proposed_Overlay_ {}

type _VerifyUniqueKind_<
  __TupleSet__ extends Array<{ kind: number }> & _RejectRepeatedKind_<__TupleSet__>
> =
  __TupleSet__[number]

type _RejectRepeatedKind_<__TupleSet__> =
  _FindRepeatedKind_<__TupleSet__> extends never
    ? unknown
    : `kind ${_FindRepeatedKind_<__TupleSet__> & (string | number)} is repeated`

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

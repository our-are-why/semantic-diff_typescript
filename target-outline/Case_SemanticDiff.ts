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
  type _Overlay_Diff_,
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
  _Map_Overlay_,
  _Overlay_Core__Proposal_ {}

interface _UNWRAP_Diff_ extends
  _$_Diff_Case_<2>,
  _Map_Overlay_,
  _Overlay_Core__Original_ {}

interface _REWRAP_Diff_ extends
  _$_Diff_Case_<3>,
  _Map_Overlay_,
  _Overlay_Core__Original_,
  _Overlay_Core__Proposal_ {}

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
  _Notch_Original_,
  _Overlay_Proposal_ {}

interface _REMOVE_Diff_ extends
  _$_Diff_Case_<7>,
  _Overlay_Original_,
  _Notch_Proposal_ {}

interface _$_Diff_Case_<__Kind__ extends number> {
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
  overlay_core__original: _Overlay_Diff_
}

interface _Overlay_Core__Proposal_ {
  overlay_core__proposal: _Overlay_Diff_
}

type _Notch_Diff_ =
  _VerifyUniqueKind_<[
    _POINT_Notch_,
    _BOUNDARY_Notch_
  ]>

interface _POINT_Notch_ extends
  _$_Notch_Diff_<0> {}

interface _BOUNDARY_Notch_ extends
  _$_Notch_Diff_<1> {}

interface _$_Notch_Diff_<__Kind__ extends number> {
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

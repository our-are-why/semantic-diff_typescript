import { useEffect, useState } from "preact/hooks"
import {
  loadCase_SemanticDiff,
  type _Loaded_Case_
} from "../../shared/source/loadCase_SemanticDiff.ts"
import {
  loadRound_Judge,
  type _File_Round_,
  type _Loaded_Round_,
  type _PARSED_Loaded_
} from "./loadRound_Judge.ts"
import type {
  _Verdict_Frame_,
  _Resolution_Item_
} from "./Round_Judge.ts"
import { Home_Judge } from "./Home_Judge.tsx"
import { Frame_Judge } from "./Frame_Judge.tsx"
import { Reconcile_Judge } from "./Reconcile_Judge.tsx"
import "./styles/Judge.css"

export {
  Judge,
  type _Save_Judge_
}

type _State_Judge_ =
  | { kind: "LOADING" }
  | { kind: "FAILED", message: string }
  | { kind: "LOADED", round$: Array<_Loaded_Round_>, case$: Array<_Loaded_Case_> }

// what saving gave back: nothing yet, saved, or the server's refusal
type _Save_Judge_ =
  | { kind: "IDLE" }
  | { kind: "SAVING" }
  | { kind: "SAVED" }
  | { kind: "FAILED", message: string }

function Judge() {
  const [state, setState] = useState<_State_Judge_>({ kind: "LOADING" })
  const [route, setRoute] = useState(routeOf__Hash())
  const [save, setSave] = useState<_Save_Judge_>({ kind: "IDLE" })

  useEffect(() => {
    fetch("./data.json")
      .then((response) => response.json() as Promise<{ round$: Array<_File_Round_>, case$: Array<{ id: string, text: string }> }>)
      .then((data) => setState({ kind: "LOADED", round$: data.round$.map(loadRound_Judge), case$: data.case$.map(loadCase_SemanticDiff) }))
      .catch((error) => setState({ kind: "FAILED", message: String(error) }))
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      setRoute(routeOf__Hash())
      setSave({ kind: "IDLE" })
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  // #<round>, or a frame that isn't there, settles once on a frame, its
  // first not judged yet, so judging it doesn't move on to the next
  useEffect(() => {
    if (state.kind !== "LOADED" || route.kind !== "FRAME") return
    const round = state.round$.find((each) => each.id === route.round)
    if (round === undefined || round.kind === "UNPARSED") return
    const frame$ = round.round.frame$
    if (frame$.some((frame) => frame.id === route.frame)) return
    const frame = frame$.find((each) => round.verdicts.verdict$[each.id] === undefined) ?? frame$[0]
    if (frame === undefined) return
    window.history.replaceState(null, "", `#${encodeURIComponent(round.id)}/${encodeURIComponent(frame.id)}`)
    setRoute({ kind: "FRAME", round: round.id, frame: frame.id })
  }, [state.kind, route])

  if (state.kind === "LOADING") return <main class="container-judge"><p class="status-judge">Loading the rounds…</p></main>
  if (state.kind === "FAILED") return <main class="container-judge"><p class="status-judge">The rounds didn't load: {state.message}</p></main>

  const replaced = (round_next: _PARSED_Loaded_) => setState({
    ...state,
    round$: state.round$.map((round) => round.id === round_next.id ? round_next : round)
  })

  const saveVerdict = async (round: _PARSED_Loaded_, id_Frame: string, verdict: _Verdict_Frame_) => {
    setSave({ kind: "SAVING" })
    const response = await fetch(`./rounds/${encodeURIComponent(round.id)}/verdicts/${encodeURIComponent(id_Frame)}`, { method: "PUT", body: JSON.stringify(verdict) })
    if (!response.ok) {
      setSave({ kind: "FAILED", message: await refusalOf(response) })
      return
    }
    replaced({ ...round, verdicts: { verdict$: { ...round.verdicts.verdict$, [id_Frame]: verdict } } })
    setSave({ kind: "SAVED" })
  }

  const saveResolution = async (round: _PARSED_Loaded_, id_Item: string, resolution: _Resolution_Item_) => {
    setSave({ kind: "SAVING" })
    const response = await fetch(`./rounds/${encodeURIComponent(round.id)}/resolutions/${encodeURIComponent(id_Item)}`, { method: "PUT", body: JSON.stringify(resolution) })
    if (!response.ok) {
      setSave({ kind: "FAILED", message: await refusalOf(response) })
      return
    }
    replaced({ ...round, resolutions: { resolution$: { ...round.resolutions.resolution$, [id_Item]: resolution } } })
    setSave({ kind: "SAVED" })
  }

  // a round handed over: asked first, as its verdicts lock
  const submitRound = async (round: _PARSED_Loaded_) => {
    if (!window.confirm(`Submit ${round.round.title}? Its verdicts can't change after.`)) return
    setSave({ kind: "SAVING" })
    const response = await fetch(`./rounds/${encodeURIComponent(round.id)}/submit`, { method: "POST" })
    if (!response.ok) {
      setSave({ kind: "FAILED", message: await refusalOf(response) })
      return
    }
    replaced({ ...round, stage: "SUBMITTED" })
    setSave({ kind: "SAVED" })
  }

  const round = state.round$.find((each) => each.id === route.round)
  if (route.kind === "HOME" || round === undefined) return <Home_Judge round$={state.round$} save={save} submitRound={submitRound} />
  if (round.kind === "UNPARSED") return <Home_Judge round$={state.round$} save={save} submitRound={submitRound} />
  if (route.kind === "RECONCILE") {
    return <Reconcile_Judge round={round} round$={state.round$} case$={state.case$} save={save} saveResolution={(id, resolution) => saveResolution(round, id, resolution)} />
  }
  const frame = round.round.frame$.find((each) => each.id === route.frame)
  if (frame === undefined) return <main class="container-judge"><p class="status-judge">Finding the frame…</p></main>
  return <Frame_Judge key={`${round.id}/${frame.id}`} round={round} frame={frame} save={save} saveVerdict={(verdict) => saveVerdict(round, frame.id, verdict)} submitRound={() => submitRound(round)} />
}

type _Route_Judge_ =
  | { kind: "HOME", round: string }
  | { kind: "FRAME", round: string, frame: string }
  | { kind: "RECONCILE", round: string }

// #, the rounds; #<round>, its first frame not judged yet; #<round>/<frame>;
// #<round>/reconcile
function routeOf__Hash(): _Route_Judge_ {
  const [round = "", part = ""] = decodeURIComponent(window.location.hash.slice(1)).split("/")
  if (round === "") return { kind: "HOME", round }
  if (part === "reconcile") return { kind: "RECONCILE", round }
  return { kind: "FRAME", round, frame: part }
}

async function refusalOf(response: Response): Promise<string> {
  try {
    const body = await response.json() as { problem$?: Array<string> }
    return (body.problem$ ?? [response.statusText]).join("; ")
  } catch {
    return `${response.status} ${response.statusText}`
  }
}

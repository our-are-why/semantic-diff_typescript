import { useEffect, useState } from "preact/hooks"
import {
  loadCase_Target,
  type _Case_Target_
} from "../../shared/source/drawn.ts"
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
import { Home_Judge, Target_Judge } from "./Home_Judge.tsx"
import { Frame_Judge } from "./Frame_Judge.tsx"
import { Reconcile_Judge } from "./Reconcile_Judge.tsx"
import {
  TARGET$,
  type _Target_
} from "../../shared/source/targets.ts"
import "./styles/Judge.css"

export {
  Judge,
  type _Save_Judge_,
  type _Loaded_Target_
}

// a target, its rounds and its settled cases, each read
interface _Loaded_Target_ {
  target: _Target_
  round$: Array<_Loaded_Round_>
  case$: Array<_Case_Target_>
}

type _State_Judge_ =
  | { kind: "LOADING" }
  | { kind: "FAILED", message: string }
  | { kind: "LOADED", target$: Array<_Loaded_Target_> }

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
      .then((response) => response.json() as Promise<{ target$: Array<{ id: string, round$: Array<_File_Round_>, case$: Array<{ id: string, text: string }> }> }>)
      .then((data) => setState({
        kind: "LOADED",
        target$: TARGET$.map((target) => {
          const files = data.target$.find((each) => each.id === target.id)
          return {
            target,
            round$: (files?.round$ ?? []).map((file) => loadRound_Judge(file, target.kind)),
            case$: (files?.case$ ?? []).map((file) => loadCase_Target(target.kind, file))
          }
        })
      }))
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

  // #<target>/<round>, or a frame that isn't there, settles once on a frame,
  // its first not judged yet, so judging it doesn't move on to the next
  useEffect(() => {
    if (state.kind !== "LOADED" || route.kind !== "FRAME") return
    const round = state.target$.find((each) => each.target.id === route.target)?.round$.find((each) => each.id === route.round)
    if (round === undefined || round.kind === "UNPARSED") return
    const frame$ = round.round.frame$
    if (frame$.some((frame) => frame.id === route.frame)) return
    const frame = frame$.find((each) => round.verdicts.verdict$[each.id] === undefined) ?? frame$[0]
    if (frame === undefined) return
    window.history.replaceState(null, "", hrefOf__Frame(route.target, round.id, frame.id))
    setRoute({ kind: "FRAME", target: route.target, round: round.id, frame: frame.id })
  }, [state.kind, route])

  if (state.kind === "LOADING") return <main class="container-judge"><p class="status-judge">Loading the rounds…</p></main>
  if (state.kind === "FAILED") return <main class="container-judge"><p class="status-judge">The rounds didn't load: {state.message}</p></main>

  const replaced = (target: _Target_, round_next: _PARSED_Loaded_) => setState({
    ...state,
    target$: state.target$.map((each) => each.target.id !== target.id ? each : {
      ...each,
      round$: each.round$.map((round) => round.id === round_next.id ? round_next : round)
    })
  })
  const urlOf = (target: _Target_, round: _PARSED_Loaded_, rest: string) => `./targets/${encodeURIComponent(target.id)}/rounds/${encodeURIComponent(round.id)}/${rest}`

  const saveVerdict = async (target: _Target_, round: _PARSED_Loaded_, id_Frame: string, verdict: _Verdict_Frame_) => {
    setSave({ kind: "SAVING" })
    const response = await fetch(urlOf(target, round, `verdicts/${encodeURIComponent(id_Frame)}`), { method: "PUT", body: JSON.stringify(verdict) })
    if (!response.ok) {
      setSave({ kind: "FAILED", message: await refusalOf(response) })
      return
    }
    replaced(target, { ...round, verdicts: { verdict$: { ...round.verdicts.verdict$, [id_Frame]: verdict } } })
    setSave({ kind: "SAVED" })
  }

  const saveResolution = async (target: _Target_, round: _PARSED_Loaded_, id_Item: string, resolution: _Resolution_Item_) => {
    setSave({ kind: "SAVING" })
    const response = await fetch(urlOf(target, round, `resolutions/${encodeURIComponent(id_Item)}`), { method: "PUT", body: JSON.stringify(resolution) })
    if (!response.ok) {
      setSave({ kind: "FAILED", message: await refusalOf(response) })
      return
    }
    replaced(target, { ...round, resolutions: { resolution$: { ...round.resolutions.resolution$, [id_Item]: resolution } } })
    setSave({ kind: "SAVED" })
  }

  // a round handed over, its verdicts locked
  const submitRound = async (target: _Target_, round: _PARSED_Loaded_) => {
    setSave({ kind: "SAVING" })
    const response = await fetch(urlOf(target, round, "submit"), { method: "POST" })
    if (!response.ok) {
      setSave({ kind: "FAILED", message: await refusalOf(response) })
      return
    }
    replaced(target, { ...round, stage: "SUBMITTED" })
    setSave({ kind: "SAVED" })
  }

  const home = <Home_Judge target$={state.target$} />
  if (route.kind === "HOME") return home
  const loaded = state.target$.find((each) => each.target.id === route.target)
  if (loaded === undefined) return home
  const target = loaded.target
  const page = <Target_Judge loaded={loaded} save={save} submitRound={(round) => submitRound(target, round)} />
  if (route.kind === "TARGET") return page
  const round = loaded.round$.find((each) => each.id === route.round)
  if (round === undefined || round.kind === "UNPARSED") return page
  if (route.kind === "RECONCILE") {
    return <Reconcile_Judge target={target} round={round} round$={loaded.round$} case$={loaded.case$} save={save} saveResolution={(id, resolution) => saveResolution(target, round, id, resolution)} />
  }
  const frame = round.round.frame$.find((each) => each.id === route.frame)
  if (frame === undefined) return <main class="container-judge"><p class="status-judge">Finding the frame…</p></main>
  return <Frame_Judge key={`${target.id}/${round.id}/${frame.id}`} target={target} round={round} frame={frame} save={save} saveVerdict={(verdict) => saveVerdict(target, round, frame.id, verdict)} submitRound={() => submitRound(target, round)} />
}

type _Route_Judge_ =
  | { kind: "HOME" }
  | { kind: "TARGET", target: string }
  | { kind: "FRAME", target: string, round: string, frame: string }
  | { kind: "RECONCILE", target: string, round: string }

// #, the targets; #<target>, its rounds; #<target>/<round>, its first frame
// not judged yet; #<target>/<round>/<frame>; #<target>/<round>/reconcile
function routeOf__Hash(): _Route_Judge_ {
  const [target = "", round = "", part = ""] = decodeURIComponent(window.location.hash.slice(1)).split("/")
  if (target === "") return { kind: "HOME" }
  if (round === "") return { kind: "TARGET", target }
  if (part === "reconcile") return { kind: "RECONCILE", target, round }
  return { kind: "FRAME", target, round, frame: part }
}

function hrefOf__Frame(id_Target: string, id_Round: string, id_Frame: string): string {
  return `#${encodeURIComponent(id_Target)}/${encodeURIComponent(id_Round)}/${encodeURIComponent(id_Frame)}`
}

async function refusalOf(response: Response): Promise<string> {
  try {
    const body = await response.json() as { problem$?: Array<string> }
    return (body.problem$ ?? [response.statusText]).join("; ")
  } catch {
    return `${response.status} ${response.statusText}`
  }
}

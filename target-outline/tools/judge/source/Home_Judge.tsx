import type {
  _Loaded_Round_,
  _PARSED_Loaded_
} from "./loadRound_Judge.ts"
import { MARK$ } from "./loadRound_Judge.ts"
import type { _Save_Judge_ } from "./Judge.tsx"
import "./styles/Home_Judge.css"

export { Home_Judge }

// every round: how much of it's judged, and, once Claude has gone through
// it, how much of what disagrees is settled
function Home_Judge({
  round$,
  save,
  submitRound
}: {
  round$: Array<_Loaded_Round_>
  save: _Save_Judge_
  submitRound: (round: _PARSED_Loaded_) => Promise<void>
}) {
  return (
    <main class="container-judge">
      {round$.length === 0 ? <p class="status-judge">No rounds yet.</p> : null}
      <ol class="rounds-home">
        {[...round$].reverse().map((round) => {
          const href = `#${encodeURIComponent(round.id)}`
          if (round.kind === "UNPARSED") {
            return (
              <li class="round-home isBroken-home">
                <span class="title-home">Round {round.id}</span>
                <p class="problem-home">Doesn't parse:</p>
                <ul class="problems-home">{round.problem$.map((problem) => <li>{problem}</li>)}</ul>
              </li>
            )
          }
          const frame_count = round.round.frame$.length
          const judged_count = round.round.frame$.filter((frame) => round.verdicts.verdict$[frame.id] !== undefined).length
          const item_count = round.reconcile.item$.length
          const settled_count = round.reconcile.item$.filter((item) => round.resolutions.resolution$[item.id] !== undefined).length
          return (
            <li class="round-home">
              <h2 class="title-home">{round.round.title}</h2>
              <p class="description-home">{round.round.description}</p>
              <div class="standing-home">
                <div
                  class="progress-home"
                  data-stage={round.stage === "SUBMITTED" ? "SUBMITTED" : judged_count === frame_count ? "READY" : "JUDGING"}
                >
                  <p class="stat-home">
                    <span class="fraction-home">{judged_count}/{frame_count}</span>
                    <span class="statWord-home">judged</span>
                    <span class="stage-home">{round.stage === "SUBMITTED" ? "submitted, Claude's turn" : judged_count === frame_count ? "ready to submit" : "judging"}</span>
                  </p>
                  <div class="bar-home" role="img" aria-label={MARK$.map((mark) => `${round.round.frame$.filter((frame) => round.verdicts.verdict$[frame.id]?.mark === mark).length} ${mark.toLowerCase()}`).join(", ")}>
                    {MARK$.map((mark) => {
                      const count = round.round.frame$.filter((frame) => round.verdicts.verdict$[frame.id]?.mark === mark).length
                      return count === 0 ? null : <span class="segment-home" data-mark={mark} style={{ flexGrow: String(count) }} title={`${count} ${mark.toLowerCase()}`} />
                    })}
                    {judged_count < frame_count ? <span class="segment-home" style={{ flexGrow: String(frame_count - judged_count) }} title={`${frame_count - judged_count} not judged`} /> : null}
                  </div>
                </div>
                {round.stage === "JUDGING" && judged_count === frame_count
                  ? <button type="button" class="submit-home" onClick={() => void submitRound(round)}>Submit {round.round.title}</button>
                  : null}
              </div>
              <ol class="frames-home">
                {round.round.frame$.map((frame, index) => {
                  const verdict = round.verdicts.verdict$[frame.id]
                  return (
                    <li>
                      <a class="frame-home" href={`${href}/${encodeURIComponent(frame.id)}`}>
                        <span class="dot-home" data-mark={verdict?.mark} aria-hidden="true" />
                        <span class="number-home">{index + 1}</span>
                        <span class="frameTitle-home">{frame.title}</span>
                        <span class="mark-home" data-mark={verdict?.mark}>{verdict === undefined ? "not judged" : verdict.mark.toLowerCase()}</span>
                      </a>
                    </li>
                  )
                })}
              </ol>
              {save.kind === "FAILED" ? <p class="problem-home">Not submitted: {save.message}</p> : null}
              {item_count > 0
                ? (
                  <a class="reconcile-home" href={`${href}/reconcile`}>
                    Reconcile: {settled_count} of {item_count} settled
                  </a>
                )
                : null}
              {round.problem$.length > 0
                ? <ul class="problems-home">{round.problem$.map((problem) => <li>{problem}</li>)}</ul>
                : null}
            </li>
          )
        })}
      </ol>
    </main>
  )
}

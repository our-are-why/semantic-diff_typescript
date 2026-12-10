import type { _Loaded_Round_ } from "./loadRound_Judge.ts"
import "./styles/Home_Judge.css"

export { Home_Judge }

// every round: how much of it's judged, and, once Claude has gone through
// it, how much of what disagrees is settled
function Home_Judge({
  round$
}: {
  round$: Array<_Loaded_Round_>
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
          const next = round.round.frame$.findIndex((frame) => round.verdicts.verdict$[frame.id] === undefined)
          const action = judged_count === 0 ? "Start judging"
            : next >= 0 ? `Continue at frame ${next + 1}`
            : "Go over the frames"
          return (
            <li class="round-home">
              <h2 class="title-home">{round.round.title}</h2>
              <p class="description-home">{round.round.description}</p>
              <p class="progress-home">
                {judged_count === frame_count ? `All ${frame_count} frames judged.` : `${judged_count} of ${frame_count} frames judged.`}
              </p>
              <a class="action-home" href={next >= 0 ? href : `${href}/${encodeURIComponent(round.round.frame$[0]?.id ?? "")}`}>{action} →</a>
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

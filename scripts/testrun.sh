#!/usr/bin/env bash
# Runs a heavy job with its memory watched: the container's anonymous memory
# (the cgroup's anon) sampled every second into .local/testrun/, the job
# killed, with every chromium, if it passes the limit given in MiB. Then it
# says what's left running. Its output is kept beside its log, which outlives
# the job; .local/ is ignored by git.
#
#   bash scripts/testrun.sh <label> <limit in MiB> <command...>

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOGS="$ROOT/.local/testrun"
mkdir -p "$LOGS"
CG=/sys/fs/cgroup
label=$1
limit=$2
shift 2
log="$LOGS/$(date -u +%Y%m%dT%H%M%S)-$label.log"

echo "# $(date -u +%FT%TZ) $label: $* (killed past anon ${limit}MiB)" > "$log"
echo "# before: $(ps -eo comm= | sort | uniq -c | awk '{printf "%s×%s ", $2, $1}')" >> "$log"
"$@" > "$log.out" 2>&1 &
pid=$!
peak=0
peak_at=""

while kill -0 $pid 2>/dev/null; do
  anon=$(awk '/^anon / {print int($2 / 1048576)}' $CG/memory.stat)
  file=$(awk '/^file / {print int($2 / 1048576)}' $CG/memory.stat)
  if (( anon > peak )); then peak=$anon; peak_at=$(date -u +%T); fi
  groups=$(ps -eo comm=,rss= | awk '{n[$1]++; s[$1]+=$2} END {for (c in n) if (s[c] > 51200) printf "%s×%d=%dMiB ", c, n[c], s[c] / 1024}')
  echo "$(date -u +%T) anon=$anon file=$file load=$(cut -d' ' -f1 /proc/loadavg) $groups" >> "$log"
  if (( anon > limit )); then
    echo "# GUARD: anon ${anon}MiB past ${limit}MiB, killing $pid and every chromium" >> "$log"
    pkill -9 -P $pid
    kill -9 $pid
    pkill -9 chromium
    break
  fi
  sleep 1
done

wait $pid
status=$?
echo "# $(date -u +%FT%TZ) exit=$status peak anon=${peak}MiB at $peak_at" >> "$log"
echo "# after: $(ps -eo comm= | sort | uniq -c | awk '{printf "%s×%s ", $2, $1}')" >> "$log"
tail -5 "$log.out"
echo "--- $log"
tail -3 "$log"

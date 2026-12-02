#!/bin/bash
# Start the study app if it is stopped, and stop it if it is running.
set -u

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT=5173
URL="http://localhost:${PORT}/"
RUNDIR="${ROOT}/.server"
PIDFILE="${RUNDIR}/vite.pid"
LOG="${RUNDIR}/vite.log"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

notify() {
  osascript -e "display notification \"$2\" with title \"$1\"" >/dev/null 2>&1 || true
}

listeners() {
  lsof -nP -iTCP:"${PORT}" -sTCP:LISTEN -t 2>/dev/null | sort -u
}

command_of() {
  ps -p "$1" -o command= 2>/dev/null || true
}

cwd_of() {
  lsof -a -p "$1" -d cwd -Fn 2>/dev/null | awk '/^n/ { print substr($0, 2); exit }'
}

is_ours() {
  local pid="$1" cmd cwd
  cmd="$(command_of "$pid")"
  cwd="$(cwd_of "$pid")"
  [[ "$cwd" == "$ROOT" || "$cwd" == "$ROOT"/* ]] || return 1
  [[ "$cmd" == *vite* || "$cmd" == *npm* || "$cmd" == *node* ]]
}

kill_tree() {
  local pid="$1" child
  for child in $(pgrep -P "$pid" 2>/dev/null || true); do
    kill_tree "$child"
  done
  kill -TERM "$pid" 2>/dev/null || true
}

stop_ours() {
  local pid lp
  if [[ -f "$PIDFILE" ]]; then
    pid="$(tr -cd '0-9' <"$PIDFILE" || true)"
    if [[ -n "$pid" ]] && ps -p "$pid" >/dev/null 2>&1; then
      kill_tree "$pid"
    fi
    rm -f "$PIDFILE"
  fi
  for lp in $(listeners); do
    if is_ours "$lp"; then
      kill_tree "$lp"
    fi
  done
  sleep 0.6
  for lp in $(listeners); do
    if is_ours "$lp"; then
      kill -KILL "$lp" 2>/dev/null || true
    fi
  done
}

foreign=0
ours=0
for lp in $(listeners); do
  if is_ours "$lp"; then
    ours=1
  else
    foreign=1
  fi
done

recorded=0
if [[ -f "$PIDFILE" ]]; then
  recorded="$(tr -cd '0-9' <"$PIDFILE" || true)"
  if [[ -n "$recorded" ]] && ps -p "$recorded" >/dev/null 2>&1; then
    ours=1
  fi
fi

if [[ "$ours" -eq 1 ]]; then
  stop_ours
  notify "SF Arch Prep" "Server stopped."
  exit 0
fi

if [[ "$foreign" -eq 1 ]]; then
  notify "SF Arch Prep" "Port ${PORT} is in use by another app, so the study server was not started."
  exit 1
fi

mkdir -p "$RUNDIR"
{
  echo ""
  echo "----- $(date '+%Y-%m-%d %H:%M:%S') starting -----"
} >>"$LOG"

cd "$ROOT"
npm run dev >>"$LOG" 2>&1 &
echo $! >"$PIDFILE"

for _ in 1 2 3 4 5 6 7 8 9 10 11 12; do
  if [[ -n "$(listeners)" ]]; then
    open "$URL"
    notify "SF Arch Prep" "Server started."
    exit 0
  fi
  if ! ps -p "$(tr -cd '0-9' <"$PIDFILE")" >/dev/null 2>&1; then
    break
  fi
  sleep 0.4
done

notify "SF Arch Prep" "The server did not start. The log is in the project .server folder."
exit 1

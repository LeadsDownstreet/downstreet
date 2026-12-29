#!/bin/bash
# Runs the portal on this computer with Node's built-in SQLite standing in for D1 (no installs),
# then runs the end-to-end and security checks, each on a fresh copy of the demo data.
# Usage: tests/security/run.sh   (needs Node 22+ and Python 3 with requests)
P=$(cd "$(dirname "$0")/../.." && pwd); T=$(mktemp -d); PORT=${PORT:-8899}
run() { # run <with keys 0|1> <command...>
  local K=$1; shift; local DBF=$T/test.db; rm -f "$DBF"
  python3 -I -c "
import sqlite3, sys; d = sqlite3.connect(sys.argv[1])
for f in ['schema.sql', 'seed-demo.sql', 'seed-demo-hub.sql', 'seed-demo-dues.sql', 'seed-demo-chat.sql', 'seed-demo-ratings.sql']: d.executescript(open(sys.argv[2] + '/' + f).read())
d.commit()" "$DBF" "$P"
  node --no-warnings "$P/tests/security/node-d1-server.mjs" "$P/src" "$DBF" $PORT $K > $T/server.log 2>&1 & local PID=$!; sleep 1.5
  "$@" http://127.0.0.1:$PORT "$DBF" | tail -1 | sed "s|^|$(basename "${@: -1}") (keys $K): |"
  kill $PID; wait $PID 2>/dev/null
}
run 0 python3 -I "$P/tests/e2e.py"
run 1 python3 -I "$P/tests/e2e.py"
run 1 python3 -I "$P/tests/security/storage_and_access.py"
run 1 python3 -I "$P/tests/security/signin_attacks.py"
run 1 node --no-warnings "$P/tests/security/admin_second_step.mjs"
ADMIN_SITE=1 run 1 node --no-warnings "$P/tests/security/admin_second_step.mjs"
run stripe python3 -I "$P/tests/security/stripe_pay.py"
ADMIN_SITE=1 run 0 python3 -I "$P/tests/security/split_sites.py" admin
PRO_ONLY=1 run 0 python3 -I "$P/tests/security/split_sites.py" pro
true

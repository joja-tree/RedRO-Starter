#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
umask 077
if [[ $# != 1 ]]; then
    printf 'Usage: bash start.sh /path/to/client-assets\n' >&2
    exit 2
fi
REDRO_ASSETS=$(cd -- "$1" && pwd -P)
for asset in data.grf rdata.grf DATA.INI; do
    if [[ ! -f "$REDRO_ASSETS/$asset" ]]; then
        printf 'Missing %s in %s\n' "$asset" "$REDRO_ASSETS" >&2
        exit 1
    fi
done
export REDRO_ASSETS
if [[ ! -e .env ]]; then
    {
        printf 'REDRO_DB_PASSWORD=%s\n' "$(od -An -N24 -tx1 /dev/urandom | tr -d ' \n')"
        printf 'REDRO_INTERSERVER_PASSWORD=%s\n' "$(od -An -N10 -tx1 /dev/urandom | tr -d ' \n')"
    } > .env
fi
docker compose build db login browser
docker compose up -d --no-build --wait --wait-timeout 240

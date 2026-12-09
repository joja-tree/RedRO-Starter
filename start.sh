#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
umask 077
prepare_only=false
if [[ ${1:-} == --prepare ]]; then
    prepare_only=true
    shift
fi
if [[ $# != 1 ]]; then
    printf 'Usage: bash start.sh [--prepare] /path/to/client-assets\n' >&2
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
if [[ $prepare_only == true ]]; then
    printf 'Validated the client assets and prepared .env for Docker Compose.\n'
    exit 0
fi
docker compose build db login browser
docker compose up -d --no-build --wait --wait-timeout 240

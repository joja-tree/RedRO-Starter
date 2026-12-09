# RedRO Docker Starter

A public, source-based Docker Compose download with the RedRO browser client,
rAthena login/character/map servers, and a new MariaDB database. The first
launch builds the images locally. It does not include the live server database,
gateway, deployment credentials, proprietary game files, or private rollback
snapshots. This starter uses rAthena's native registration, not the live account
portal. The default is Renewal with packet version 20211103.

## Start

1. Install Docker Engine or Docker Desktop with the Compose plugin.
2. Extract the source download. Obtain your own compatible client files:
   `data.grf`, `rdata.grf`, and `DATA.INI`. Keep them outside the source tree.
3. From the extracted directory, run `bash start.sh /path/to/client-assets`.
   The first build requires internet access and can take several minutes.
4. Visit <http://localhost:3338/api.html?app=ONLINE>. Give the client time to
   load. Create a local account by signing in once with a username ending in
   `_M` or `_F`, then sign in again without the suffix. Create a character,
   enter a map, and reconnect to confirm it saved.

Only the local web port is published. For a remote test server, forward port
3338 with `ssh -N -L 3338:127.0.0.1:3338 user@server` instead of exposing
database or game ports. This download is a local starter, not a public game
hosting configuration.

To check logs, run `REDRO_ASSETS=/path/to/client-assets docker compose logs --tail=100`.
Run the same command with `down` instead of `logs --tail=100` to stop the stack.
The database persists in a Docker volume; keep the generated `.env` with this
installation and do not remove the volume if you want to keep progress.

## Deployment checks

The [Deployment smoke test](https://github.com/joja-tree/RedRO-Starter/actions/workflows/deployment-smoke.yml)
builds all three images, checks the browser entry point, and starts MariaDB
and the rAthena services against a fresh database on pull requests, pushes to
`main`, and version tags. It does not publish images or require game assets.

Before using a release, repeat the gameplay check in step 4 on a private test
machine with your own compatible assets. Register a disposable test account,
enter a map, make a change, and reconnect to confirm it persisted. The public
workflow does not test asset loading, WebSocket login, or in-game behavior.

The included browser source is based on
[roBrowserLegacy](https://github.com/MrAntares/roBrowserLegacy), under GPLv3.
The Dockerfile fetches the pinned [rAthena source](https://github.com/rathena/rathena)
for the server and the [JavaScript Remote Client source](https://github.com/FranciscoWallison/roBrowserLegacy-RemoteClient-JS)
for the asset server and proxy.

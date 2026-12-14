# Shared Python API

The site can use one shared SQLite database for the quiz leaderboard, public reviews, and study session statistics. The API must run on a Python host with persistent disk; static hosting alone cannot run it.

## Run the API

Use Python 3.10 or newer. Set these environment variables in the server's dashboard:

- `AMORY_ADMIN_TOKEN`: a long random secret used to view private usage sessions and delete a review.
- `AMORY_ALLOWED_ORIGIN`: the exact public website origin, such as `https://example.com`.
- `AMORY_API_HOST`: set to `0.0.0.0` on a hosted server.
- `AMORY_API_PORT`: optional; the API uses the host's `PORT` automatically, then falls back to `8000` locally.
- `AMORY_DB_PATH`: optional path on a persistent disk for `amory.sqlite3`.

Start the service with `python api.py`. SQLite tables are created on first start. Keep the SQLite file on persistent storage; an ephemeral filesystem loses the shared data when the service restarts.

## Example: deploy on Render

1. Push `api.py` to your GitHub repository and create a **Web Service** in Render connected to that repository. Choose the repository root as the root directory.
2. Set the build command to `echo "No external dependencies"` and the start command to `python api.py`.
3. In the service's environment settings, add `AMORY_ADMIN_TOKEN` (a long random secret), `AMORY_ALLOWED_ORIGIN` (for GitHub Pages use the site origin, such as `https://username.github.io`, with no repository path), and `AMORY_API_HOST`=`0.0.0.0`. Render's `PORT` is picked up automatically.
4. Attach a persistent disk mounted at `/opt/render/project/src/storage` and set `AMORY_DB_PATH` to `/opt/render/project/src/storage/amory.sqlite3`. Deploy the service and wait for its `onrender.com` URL.
5. Open `https://YOUR-SERVICE.onrender.com/api/health`; it should return `{"ok": true}`. Put `https://YOUR-SERVICE.onrender.com` (no trailing slash) in `window.AMORY_API_URL` in the site's `api-config.js` file, commit and push that change, then open the deployed website and submit a review or quiz score to confirm new submissions reach the API.

Render's free web services do not support persistent disks. For this SQLite setup, choose a plan that supports a persistent disk; otherwise the database can be lost when the service restarts or deploys. See Render's [web service deployment guide](https://render.com/docs/web-services), [persistent disk guide](https://render.com/docs/disks), and [environment variable guide](https://render.com/docs/configure-environment-variables).

## Connect the website

After deploying the API over HTTPS, set `window.AMORY_API_URL` in both `api-config.js` and `docs/api-config.js` to its base URL, without a trailing slash. For example: `https://api.example.com`.

The browser calls `GET` and `POST /api/leaderboard`, `GET` and `POST /api/reviews`, `GET` and `POST /api/usage`, and `DELETE /api/reviews/{id}`. Usage sessions are synchronized when a visit starts, every 30 seconds, and when a tab is hidden. Public `POST /api/usage` accepts session updates; `GET /api/usage` requires `X-Admin-Token`. On `thong-ke.html`, enter the `AMORY_ADMIN_TOKEN` value to view sessions; it is held only in the page and sent over HTTPS. The report page polls the shared API every 30 seconds and exports sessions, reviews, and leaderboard positions to CSV. The delete endpoint also checks `X-Admin-Token`; the secret is never stored in the public JavaScript files.

Scores, reviews, and study sessions recorded before the API is connected remain in each browser's local storage and are not automatically uploaded. The API records the entered display name or an anonymous label, session start time, visibility, and estimated time while the page is visible. It does not collect IP addresses. The public API accepts anonymous submissions, so the score table is a community leaderboard and does not verify quiz answers against the server. Set the API URL in both root and `docs` configuration files if both site copies are published.

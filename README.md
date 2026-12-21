Storefront built with React and [Vite](https://vite.dev). Tests run on [Vitest](https://vitest.dev).

## Available Scripts

In the project directory, you can run the commands below

Configure shopizer backend in public/env-config.js

## Requires Node 20.19+ (or 22.12+)

### USING NPM

### `npm i`

If it fails run the following

### `npm install --legacy-peer-deps`

### `npm run dev` (or `npm start`)

http://localhost:3000

### `npm run build` / `npm run preview` / `npm test`

Production build to `build/` (override with `BUILD_PATH`), serve it locally, and run the unit tests.

## Devcontainer

The repository ships a devcontainer (`.devcontainer/devcontainer.json`) with Node 20 and [Claude Code](https://claude.com/claude-code) preinstalled. Dependencies are installed automatically when the container is created.

Open the folder in VS Code (or IntelliJ) and choose **Reopen in Container**. Port 3000 is forwarded to the host.

Inside the container, manage the dev server with the `frontend` script (available on the `PATH`, or as `./frontend` from the repository root):

| Command            | Description                                         |
|--------------------|-----------------------------------------------------|
| `frontend start`   | start the dev server in the background              |
| `frontend stop`    | stop the dev server                                 |
| `frontend restart` | restart the dev server                              |
| `frontend status`  | show whether the dev server is running              |
| `frontend logs`    | follow the dev server output                        |

The shop is then available on the host at http://localhost:3000. The backend is expected at `http://localhost:8080` on the host (see `APP_BASE_URL`).

Run `claude` in the container terminal to start Claude Code (log in on first use; the login survives container rebuilds).

### docker files ###

docker build . -t shopizerecomm/shopizer-shop:latest

docker run \
-e "APP_MERCHANT=DEFAULT" \
-e "APP_BASE_URL=http://localhost:8080" \
-it --rm -p 80:80 shopizerecomm/shopizer-shop-reactjs

http://localhost

## Change theme color

env should have
APP_THEME_COLOR=#D1D1D1

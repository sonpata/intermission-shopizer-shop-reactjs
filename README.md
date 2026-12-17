The shop front end: React 19, React Router, Redux Toolkit and Bootstrap 5, built with [Vite](https://vite.dev).

## Available Scripts

Configure shopizer backend in public/env-config.js

Requires Node 22.22 or newer.

| Command           | Description                              |
|-------------------|------------------------------------------|
| `npm ci`          | install dependencies                     |
| `npm run dev`     | dev server on http://localhost:3000      |
| `npm run build`   | production build into `build/`           |
| `npm run preview` | serve the production build locally       |
| `npm run lint`    | lint `src/`                              |

## Devcontainer

The repository ships a devcontainer (`.devcontainer/devcontainer.json`) with Node 22 and [Claude Code](https://claude.com/claude-code) preinstalled. Dependencies are installed automatically when the container is created.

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

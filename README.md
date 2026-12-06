# git-overview

Generate a clean, shareable GitHub profile summary in seconds—combining public repositories, contribution activity, and language stats in a single dashboard.

## Highlights

* **Two Switchable Templates**: View any profile in **GitHub Style** (layout-familiar, sidebar + repo overview) or **Project Focused** (repo-first spotlight with detailed cards).
* **Explore GitHub**: Browse **Trending** repositories, global developer **Rankings**, and an interactive 3D **Dev Globe**.
* **Export & Share**: Download profiles as **PNG**, **JPG**, **SVG**, or **PDF**, share via QR code, or generate dynamic OpenGraph previews.
* **Built for Speed**: Next.js 15 App Router + TypeScript, Tailwind CSS, GraphQL/REST fallback, and Redis-backed caching.

## Run Locally

You’ll need Git and Docker with Compose. If you use Docker Desktop, start it before running the commands below. Docker runs both the app and its Redis cache, so you don’t need to install Node.js or Redis separately.

```bash
git clone https://github.com/mario-pv/git-overview.git
cd git-overview
docker compose up --build -d
```

When the build finishes, open http://localhost:3000 and enter a GitHub username to try it. If the page isn’t ready yet, run **docker compose logs -f web** to see the startup logs.

**To stop the app and keep its cached data:**

```bash
docker compose down
```

**Optional: Add a GitHub token**

No token is needed to get started. By default, the app uses GitHub’s public API, which has lower rate limits. To use a token, copy **.env.example** to **.env.local**, set **GITHUB_TOKEN** in that file, then run **docker compose up -d** again. *Keep .env.local out of Git*.

**Develop with live reload**

If you’re editing the code, use the development configuration instead of the regular startup command:

```bash
docker compose -f compose.yaml -f compose.dev.yaml up --build
```
Open the same local address. Changes to the source appear without rebuilding the image.
Press Ctrl+C in the terminal to stop.

## Inspiration

Partial functionality and UI layout inspiration drawn from other sites: gitdiagram.com/ gitingest.com/ GitSummarize.com/ checkmygit.com/ 




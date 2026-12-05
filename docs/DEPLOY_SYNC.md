# Deploy sync

Production Inner Light is built from **this public repository** plus the **private
content package**. There is no separate private fork of the code: what runs in
production is the code published here, so the published source stays the Corresponding
Source required by the AGPL.

## Website (`frontend/`)

1. Check out this repository at the commit being deployed.
2. Fetch the private content package (a private repository or artefact store) into a
   folder outside the checkout, e.g. `../private-content`.
3. Apply it:

   ```bash
   cd frontend
   npm ci
   node scripts/apply-private-content.mjs ../../private-content
   ```

   This replaces `content/*` and `data/`, copies `public/` brand files and the
   `src-content/` TypeScript modules over the samples, and removes `.sample-content`
   so the full prebuild checks run.
4. Optionally run `npm run prebuild:almanac` against the production API to embed the
   almanac window into city pages.
5. `npm run build` → static export in `frontend/out/`.
6. Deploy with `npx wrangler deploy -c wrangler.static.jsonc` (static assets plus the
   Worker gateway in `frontend/workers/static-gateway/`).

Set `NEXT_PUBLIC_SOURCE_CODE_URL` to the public URL of this repository so the footer
"Source code" link is shown.

Only content and brand files differ between the public build and production. If a
deploy needs a **code** change, it must land in this repository first.

## API (`api/`) and calculation service (`calc-engine/`)

Docker images are built from the `api/` and `calc-engine/` folders of this repository
(each has its own `Dockerfile`). The production compose / orchestration definition is
kept with the deployment platform; it references images built from this repository and
does not add code.

- `calc-engine` listens on 8000; the API reaches it through `CALC_ENGINE_BASE_URL`.
- `api` listens on 8001 and runs the RQ worker from the same image
  (`python -m app.worker`).

The private content package does not affect the API or calculation service.

## Secrets

Secrets are supplied only through environment variables on the deploy platform
(for example Cloudflare Worker secrets and the container platform's environment
settings). None are stored in this repository. The `.env.example` files list the
variable names with safe local defaults.

| Service | Secret variables (examples) |
| --- | --- |
| frontend build / Worker | `INTERNAL_API_KEY`, `INNER_LIGHT_SERVER_API_KEY`, `BUTTONDOWN_API_KEY`, `INDEXNOW_KEY`, Cloudflare API token |
| api | `DATABASE_URL`, `REDIS_URL`, `INNER_LIGHT_SERVER_API_KEY` |
| calc-engine | none required |

## Keeping the public repository in sync

- Every production deploy corresponds to a commit in this repository.
- Tag releases (`vYYYY.MM.DD`) when deploying so the running version can be matched to
  its source.
- The private content package is versioned separately; it contains no code that
  changes program behaviour beyond the text, data and artwork described in
  [`PRIVATE_CONTENT.md`](./PRIVATE_CONTENT.md).

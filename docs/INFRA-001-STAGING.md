# INFRA-001 staging setup

**Status:** Founder-approved 2026-12-04. Founder UAT on the staging origin passed in full the same day. RELEASE-001 then approved a v7 production deploy that excludes this staging tooling. The `staging/` directory is not part of `main`.

Production stays GitHub Pages from `main`:

https://kevinmhc.github.io/japan-tax-free-tracker/

Do not change that project’s settings. The production tree is `?v=7` and does not load `staging-uat.js`.

Staging is Cloudflare Pages on the Free plan (no extra cost, no Functions, no environment variables, no paid add-ons). It is a different website address, so the phone’s saved production records are not used. Use synthetic shops only.

## Live staging (verified 2026-12-04, Asia/Hong_Kong)

| Fact | Value |
|---|---|
| Project name | `japan-tax-free-tracker-staging` |
| Project id | `13f45b1e-a5d5-43cb-be72-2a1563f693cd` |
| Source | None. Git is not connected. |
| How it was published | Direct Upload of `staging/dist` built from commit `ab5c31855071a628d9b54db4db5b330e3000302d` |
| Deployment id | `47a1e3c4-cca7-42fa-84a9-c22bd4375c97` |
| Pages environment | “production” of this Pages project only. This is not GitHub Pages production. |
| Functions | Off (`uses_functions: false`). 15 files. Latest stage: deploy success. |
| Stable URL | https://japan-tax-free-tracker-staging.pages.dev/ |
| Immutable URL | https://47a1e3c4.japan-tax-free-tracker-staging.pages.dev/ |
| Camera fixture | https://japan-tax-free-tracker-staging.pages.dev/jtr-qr.png |

Git-connected previews are not available yet. Creating the project with a Git source failed: HTTP 401, code 8000011, an internal issue with this account’s Cloudflare Pages Git installation. The project was created without a Git source. Automatic development-branch previews are therefore not connected. That is not a UAT blocker. Do not put an API token or a password in this repository.

Build settings already stored on the project, for a later Git connection:

- Framework: none
- Build command: `node staging/build.mjs`
- Output directory: `staging/dist`
- Root directory: `/`
- Functions: off

Do not auto-deploy `main` with that build command until Git is connected carefully. `main` does not currently contain `staging/build.mjs`.

## Later Git connection

When the Git installation works, connect `kevinmhc/japan-tax-free-tracker` and turn preview deployments on. Until then, a new staging upload is a Direct Upload of a freshly built `staging/dist`, not an automatic preview of a branch.

The build injects the staging banner and the three sample buttons into `staging/dist/index.html` only. The repository root `index.html` stays without that script. `staging/` must not be uploaded to GitHub Pages. See `docs/RELEASE.md`.

Local check of the build, without publishing:

```bash
node staging/build.mjs
```

Output is `staging/dist/` (gitignored). The buttons do nothing unless the host name ends with `.pages.dev`.

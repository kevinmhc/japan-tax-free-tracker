# INFRA-001 staging setup

**Status:** Founder-approved 2026-12-04. Staging only. Production release is not authorised.

Production stays GitHub Pages from `main`:

https://kevinmhc.github.io/japan-tax-free-tracker/

Do not change that project’s settings. Do not deploy `?v=7` there. Cache-bust on `main` stays `?v=6`.

Staging is Cloudflare Pages on the Free plan (no extra cost). It is a different website address, so the phone’s saved production records are not used. Use synthetic shops only.

Live URLs (fill in after the Cloudflare account is authorised and the project is created):

- Preview for this branch / pull request: `https://<preview>.<project>.pages.dev`
- Project URL, if one is assigned: `https://<project>.pages.dev`

## Create the project (no tokens in the repo)

1. The Founder authorises the Cloudflare account separately. Do not put an API token or a password in this repository.
2. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**.
3. Repository: `kevinmhc/japan-tax-free-tracker`.
4. Production branch in Cloudflare can stay `main`. That only updates the `pages.dev` site. It does not change GitHub Pages.
5. Build settings:
   - Framework preset: None
   - Build command: `node staging/build.mjs`
   - Build output directory: `staging/dist`
   - Root directory: `/`
6. **Preview deployments: On.** Founder checks use the preview URL for pull request #1, not the live GitHub Pages site.
7. **Pages Functions: Off.** Do not add a `functions/` directory. No environment variables are required.
8. After the first preview build, write the `https://….pages.dev` address into the two lines above and into `docs/BATCH-A-FOUNDER-UAT.md`.

The build injects the staging banner and the three sample buttons into `staging/dist/index.html` only. The repository root `index.html` stays without that script. `staging/` must not be uploaded to GitHub Pages. See `docs/RELEASE.md`.

Local check of the build, without publishing:

```bash
node staging/build.mjs
```

Output is `staging/dist/` (gitignored). Open that folder’s `index.html` only to confirm the file exists. The buttons do nothing unless the host name ends with `.pages.dev`.

# openwyrd.org

Source for the project website at <https://openwyrd.org>. Static site, deployed via Cloudflare Pages.

## Layout

```
openwyrd-org/
├── src/
│   ├── index.md          # Home page — the front door
│   ├── canary.md         # Mirror of /CANARY.md from openwyrd/mop, build-time fetch
│   ├── spec.md           # Mirror of /spec/MOP-001.md, build-time fetch
│   ├── conformance.md    # Compliance matrix (live impl pass/fail)
│   ├── governance.md     # Mirror of /governance/CHARTER.md
│   └── manifesto.md      # Mirror of /MANIFESTO.md
├── public/               # Static assets (CSS, fonts, robots.txt)
├── .well-known/
│   └── maintainer.asc    # PGP public key — alternate fingerprint verification source
└── build.mjs             # Pulls source markdown from openwyrd/mop at build time
```

## URL structure

Path-based, single static deploy:

| Path | Source |
|---|---|
| `/` | `src/index.md` |
| `/spec` | latest `MOP-001.md` from `openwyrd/mop` (build-time) |
| `/spec/mop-NNN` | individual MOP doc (build-time) |
| `/canary` | `CANARY.md` + `CANARY.md.asc` from `openwyrd/mop` |
| `/conformance` | live compliance matrix from `openwyrd/mop-conformance` |
| `/governance` | `governance/CHARTER.md` |
| `/manifesto` | `MANIFESTO.md` |
| `/.well-known/maintainer.asc` | static PGP key |

## Deploy

Cloudflare Pages, GitHub-connected. Builds on push to `main`. Custom domains: `openwyrd.org`, `www.openwyrd.org`.

`openwyrd.com` is a defensive grab — handled by a CF Bulk Redirect 301 at the zone level. No deploy artifact needed there.

## License

Apache-2.0. The mirrored prose retains its CC-BY-4.0 license from `openwyrd/mop`.

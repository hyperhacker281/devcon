# About this demo branch

This branch is used only for the public interactive presentation of DevCon.

- All people, devices, documents, addresses, locations and notifications are synthetic.
- `demo123` is a walkthrough-only password, not a real account credential.
- The native device bridge is not required for the presentation.
- Images are generated locally rather than fetched from a photograph library or map service.
- The Content Security Policy prevents remote backend, map-tile, native-scheme and cross-origin application connections.
- Uploads and other edits remain in memory for the current tab only.
- The Vercel configuration serves the existing `ui/` shell as static files and enables automatic Git deployment for this `demo` branch.
- The source `main` branch is excluded from automatic Vercel deployment by this configuration.

No production API, private host, Tailscale network, personal account, real clipboard, vault, device or signing secret is needed or contacted.

See [README.md](README.md) for functionality, local setup, native build prerequisites, tests, and deployment security boundaries.

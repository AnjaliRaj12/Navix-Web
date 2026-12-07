# Security Policy

## Reporting a vulnerability
Please do **not** open a public issue for security problems. Email the maintainer
(see the GitHub profile) or use GitHub's *Report a vulnerability* button under the
repository's **Security** tab. You can expect an acknowledgement within a few days.

## Design notes relevant to security
- The Google Maps API key is read **server-side only** (`process.env.GOOGLE_MAPS_API_KEY`)
  and is never exposed to the browser; all Google requests go through `/api/maps/*`.
- `/api/maps/*` endpoints are rate limited per IP (see `lib/rate-limit.ts`).
- Authentication in this repository is a **front-end demo** (no real credential
  verification; no password is stored or transmitted). Do not enter real credentials.

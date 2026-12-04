# Security Policy

## Reporting a vulnerability

Please do **not** post vulnerabilities, credentials, or sensitive data in
public issues. Use GitHub's private vulnerability reporting
([Security advisories](https://github.com/security/advisories/new))
to report security issues privately.

Include the affected page or endpoint, reproduction steps, and expected
impact. Test against your own local instance, not other people's data.

## What this site does

Agent Skillmark is a static site. The public site:
- Requires no account and stores no user data server-side.
- Runs all interactive features (bookmarks, search, copy) locally in the
  browser via `localStorage` — nothing leaves the device.
- Never executes downloaded skill content or repository code.
- Treats all external content as untrusted data.

## Secrets

No API keys, database credentials, or auth secrets are committed to the
repository. This is a static site with no server-side secrets. If you add
environment-specific configuration in the future, keep secrets in gitignored
`.env` files and never commit them.

## Before deployment

- Run `npm run build` and verify all pages return 200.
- Review any new third-party dependencies for known vulnerabilities.
- Keep contact and operational details public — they are not sensitive.

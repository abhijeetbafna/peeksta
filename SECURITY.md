# Security Policy

**Last Updated:** December 27, 2026

## Supported Versions

| Version | Supported |
| ------- | --------- |
| Latest (`v2.x`) | Yes |
| Earlier versions | No |

## Security Architecture

- **Client-Side Isolation:** All ZIP/JSON archive parsing, nested archive unpacking (capped at depth 2), reciprocity calculations, DM indexing, and analytics execute locally inside browser memory.
- **No External Font/Avatar Trackers:** Fonts are self-hosted via `@fontsource-variable` packages. No third-party avatar brokers are used.
- **Strict Output Handling & Link Safety:** Exported HTML/PDF chat archives escape untrusted message content and sender strings. External profile links open with `rel="noopener noreferrer"` to prevent reverse tabnabbing.
- **HTTP Security Headers:** Production deployments enforce `Strict-Transport-Security` (HSTS), `Content-Security-Policy` (CSP with `font-src 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restrictive `Permissions-Policy` headers.
- **Automated Supply-Chain & CI Checks:** GitHub Actions runs linting (`oxlint`), unit/integration tests (`vitest`), production builds (`vite build`), and `npm audit --audit-level=high` on every push and pull request. Dependabot monitors `npm` and `github-actions` weekly.

## Reporting a Vulnerability

If you discover a security vulnerability in Peeksta, please report it responsibly:

1. **Do not** open a public GitHub issue with exploit details.
2. Use GitHub's **Private Vulnerability Reporting** (**Security** tab -> **Advisories** -> **Report a vulnerability**) on `abhijeetbafna/peeksta`.
3. Include steps to reproduce, affected files/components, and potential impact.

We aim to acknowledge reports within **48 hours** and provide a remediation plan or patch as soon as possible.

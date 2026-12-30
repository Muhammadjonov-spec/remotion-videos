# Security Policy

## Reporting a Vulnerability
If you discover a command-injection risk in MCP subprocess wrappers, path-traversal issue in `episode.json` resolution, or accidental secret exposure:

1. **Do not** open a public issue with exploit details.
2. Report privately via GitHub Security Advisories (`Security -> Advisories -> New draft security advisory`).

## Safe Usage Notes
- Never execute untrusted `episode.json` manifests containing arbitrary paths outside the project workspace.
- Never commit `.env` credentials or raw voice files (`inputs/`) to version control.

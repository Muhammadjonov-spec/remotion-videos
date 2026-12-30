# Security Policy

## Reporting a Vulnerability
If you discover a command-injection risk in MCP subprocess wrappers, path-traversal issue in `episode.json` resolution, or accidental secret exposure in [`Muhammadjonov-spec/remotion-videos`](https://github.com/Muhammadjonov-spec/remotion-videos):

1. **Do not** open a public GitHub issue with exploit details.
2. Report privately via [GitHub Security Advisories](https://github.com/Muhammadjonov-spec/remotion-videos/security/advisories/new) or email [muhammadjonovsardorbek07@gmail.com](mailto:muhammadjonovsardorbek07@gmail.com).

## Safe Usage Notes
- Never execute untrusted `episode.json` manifests containing arbitrary paths outside the project workspace.
- Never commit `.env` credentials or raw voice files (`inputs/`) to version control.

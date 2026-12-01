# Decisions

- **Route map over a generic result card:** it turns duration and dependencies into an immediate, shareable artifact.
- **NDJSON streaming:** works with the native Fetch stream and lets the deterministic rules engine and a future provider share the same UI contract.
- **Deterministic local sharing:** scopes are base64url JSON with a version prefix. They are transparent, validated and need no database; the URL size is capped by input validation.
- **Rules engine is the reliable default:** external models are optional. Domain, integration and risk detection improve demo value without exposing a secret.
- **System fonts:** keeps the prototype fast and removes a network dependency.

# ML Worker (Provided Black-Box)

This service simulates long-running ML inference.

Contract:
- `POST /process`
- ~30s processing delay
- Random response:
  - success: `200` with `{ "status": "done" }`
  - failure: `500` with `{ "error": "processing failed" }`

This component is treated as external and should not be modified for business logic.

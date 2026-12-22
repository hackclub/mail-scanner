# Mail Scanner

A little app to help me mark stuff as mailed.

## Quick Start

### Development

```bash
bun install
bun run dev
```

The Vite dev server includes a proxy to bypass CORS during development.

### Production

```bash
bun run build
bun start
```

This builds the frontend and starts the Bun server on port 3000. The Dockerfile does the same on `dhi.io/bun`, which needs a `docker login dhi.io` first.

### Checks

```bash
bun run lint
bun run format:check
bun run knip
bun run test
```

## Usage

1. Enter your Hack Club Mail API key in the app. (Or import via QR code)
2. Point your camera at the QR code on the letter.
3. Profit!

## API Proxy

For CORS reasons, there is a small Bun server that proxies requests to the Hack Club Mail API:

- `POST /api/letters/{id}/mark_mailed` -> `https://mail.hackclub.com/api/v1/letters/{id}/mark_mailed`
- `GET /api/letters/{id}` -> `https://mail.hackclub.com/api/v1/letters/{id}`

API keys are passed from the client through the proxy and never stored server-side.

## Environment Variables

The app requires no configuration - users provide their own API keys in the UI.

**Optional:**

- `PORT` - Server port (default: `3000`)

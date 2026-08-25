# `s:`

**The secure Web, without `https://`.**

Instead of:

```text
https://example.com
```

write:

```text
s:example.com
```

`s` means secure. There is no new DNS, proxy, redirect service, account,
tracking, or replacement for HTTPS. Resolution is the local transformation:

```text
s:example.com/path?a=1#result
                 ↓
https://example.com/path?a=1#result
```

This repository contains the v1 reference resolver, CLI, Chromium extension
proof of concept, native protocol handlers, shared conformance tests, and a
public mini-specification.

## Quick start

Node.js 20 or newer is required for the reference CLI and tests.

```bash
npm test
node cli/s.js --resolve 's:example.com/path'
npm link
s --resolve s:nrun.io
```

Without `--resolve`, the CLI opens the result in the default browser:

```bash
s example.com
s 's:example.com/path'
```

## Chrome / Chromium extension

Chrome extensions can register an omnibox **keyword**, but cannot claim an
arbitrary URI scheme in the address bar. The v1 compatibility interaction is
therefore `s` + Space + `example.com`, displayed as:

```text
s example.com
```

To load the proof of concept:

```bash
npm run build:chrome
```

Then open `chrome://extensions`, enable Developer mode, choose **Load
unpacked**, and select the `chrome/` directory. The extension asks only for
local storage (for its enabled switch), has no host access, and sends no
telemetry.

## Literal `s:` links on macOS

The macOS implementation is a small native AppKit protocol handler. It does
not require Node.js after it is built.

```bash
./native/macos/install.sh
open 's:example.com/path'
```

macOS may ask which application should handle the custom scheme. The native
handler validates the input, constructs an HTTPS URL, and hands it to the
default browser. It does not proxy or observe the connection.

Linux and Windows user-level registration helpers are in `native/linux/` and
`native/windows/`; these v1 helpers invoke the reference Node.js CLI.

## Security boundary

The resolver guarantees that accepted input produces an `https://` URL and
never produces `http://`. The browser—not this resolver—performs DNS, TLS,
certificate validation, redirects, HSTS processing, and navigation. A remote
HTTPS server can still return a redirect; browser-level prevention of a later
HTTP redirect is outside a CLI or OS handler's control. See
[`docs/security-model.md`](docs/security-model.md) for the precise boundaries.

## Project map

- [`spec/S-PROTOCOL.md`](spec/S-PROTOCOL.md) — normative mini-specification
- `core/` — dependency-free reference resolver
- `test/cases.json` — shared machine-readable conformance corpus
- `cli/` — resolve-only and open commands
- `chrome/` — Manifest V3 compatibility proof of concept
- `native/` — macOS implementation and Linux/Windows registration helpers
- `docs/` — architecture, limitations, proposal, and standards roadmap

## Development

```bash
npm run check
npm run test:macos   # requires macOS and the Swift toolchain
```

`npm run build:chrome` copies the reference resolver into the self-contained
extension package. A test verifies that the copy is byte-for-byte identical.

Licensed under the MIT License.

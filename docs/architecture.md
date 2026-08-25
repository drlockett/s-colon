# Architecture

The complete v1 data path is deliberately small:

```text
input → local parser/validator → https:// URL → default browser
```

There is no server-side component. The project does not query DNS, establish
TLS, inspect traffic, store history, or proxy requests. Those remain browser
and operating-system responsibilities.

## Components

The dependency-free module in `core/resolver.js` is the reference behavior. It
returns a string or a stable typed error. It validates with the runtime's
WHATWG URL implementation, then emits the original destination prefixed by
`https://` so it does not unnecessarily rewrite paths or fragments.

The CLI imports that module directly. The Chrome package must be a standalone
extension directory, so `npm run build:chrome` copies the same source into
`chrome/generated/`; an automated test ensures no drift. The extension adds
only an omnibox event adapter and local enabled-state storage.

The native macOS app is a standalone Swift protocol handler so literal `s:`
links work without a Node.js runtime. It duplicates the minimal security rules
and is smoke-tested separately. Linux and Windows v1 registration helpers
route the operating-system custom scheme to the reference CLI.

All implementations are expected to consume `test/cases.json` as the shared
conformance corpus as they mature. V1 directly runs the corpus against the
reference resolver.

## Trust boundaries

The resolver trusts neither input nor a network service. Accepted output is
handed to the system browser. From that point onward the browser owns URL
canonicalization, DNS, TLS, certificates, redirects, HSTS, permissions,
origins, and rendering. No NodeRunner platform service is involved.

## Why no service

A redirect service would learn destinations, add an availability dependency,
create a phishing target, and weaken the standards proposition. Local syntax
translation has none of those costs and is sufficient for the feature.

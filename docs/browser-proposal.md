# Proposal: native `s:` secure web shorthand

## Summary

`s:` provides an unambiguous human-readable shorthand for HTTPS URLs while
preserving existing DNS, TLS, HTTP, certificate, origin, and web-security
semantics.

```text
s:example.com/a?q=1 → https://example.com/a?q=1
```

This is not a new transport protocol. It is a parser-level alias expressing
secure navigation intent.

## User problem

People commonly omit a URL scheme and rely on browser heuristics that may
search, navigate, or upgrade. `https://` is explicit but long and visually
noisy. `s:` is short enough for speech, print, QR captions, terminals, and
manual entry while remaining an explicit signal rather than a guess.

## Proposed browser behavior

When top-level navigation input is parsed as an `s:` URI, the browser should:

1. parse and validate the constrained host-based destination locally;
2. reject nested schemes, userinfo, malformed or ambiguous syntax;
3. construct the equivalent HTTPS URL before any network or suggestion
   request;
4. navigate using the browser's ordinary HTTPS stack and origin model;
5. retain secure intent through redirects and refuse automatic HTTP downgrade;
6. display and copy the canonical HTTPS URL, with an optional UI affordance
   indicating that secure shorthand initiated the navigation.

The parser should never send the raw `s:` input to a default search engine.

## Architectural impact

The feature needs no DNS change, proxy, resolver service, certificate change,
new origin type, or content-layer API. Once transformed, the navigation is an
ordinary HTTPS navigation. The main browser-specific design work is input
classification, error UX, and carrying secure intent across redirects.

## Compatibility and collision study

Before experimentation, vendors should study existing external-protocol use
of `s`, registered-scheme requirements, enterprise policy interaction, and
copy/paste expectations. A runtime flag or origin trial is not naturally
suited to address-bar parser behavior; an explicit experimental browser flag
and public parser corpus may be more appropriate.

## Security and privacy

The proposal narrows behavior: it can create only HTTPS navigation and rejects
arbitrary scheme injection. It must preserve certificate warnings, HSTS,
mixed-content rules, permissions, cookies, referrers, and origins. Resolution
is local and adds no browsing-history recipient.

Secure shorthand does not certify destination trust. Browser IDN and deceptive
URL protections continue to apply.

## Open design questions

- Is scheme matching case-insensitive if `s` becomes formally registered?
- Does the displayed/copied value become `https://...` immediately?
- How should redirect downgrade failure be surfaced?
- Which parser standard and registration venue should own the feature?
- Should enterprise policy be able to disable or restrict shorthand parsing?

## Experimental implementation

This repository supplies a dependency-free resolver, machine-readable corpus,
Manifest V3 keyword adapter, and literal native handler. The Chrome adapter's
`s example.com` syntax is evidence tooling, not the proposed final UX.

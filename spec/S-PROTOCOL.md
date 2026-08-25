# `s:` Secure Web Shorthand URI Scheme

## Status

This document specifies an experimental v1 shorthand. It is not an IETF,
WHATWG, or browser-vendor standard. The key words **MUST**, **MUST NOT**,
**SHOULD**, **SHOULD NOT**, and **MAY** are to be interpreted as described by
BCP 14 when, and only when, they appear in all capitals.

## Abstract

An `s:` URI expresses human intent to navigate to an existing web destination
using HTTPS. `s:example.com/a` transforms locally to
`https://example.com/a`. The scheme introduces no transport, naming system,
origin model, certificate system, or network intermediary.

## Motivation

`https://` contains syntax useful to machines but cumbersome in human input.
`s:` is an explicit, memorable secure-navigation marker rather than a guess
made from an omitted scheme.

## Terminology

- **s URI**: an input beginning with the exact v1 prefix `s:`.
- **destination**: all characters following that prefix.
- **resolved URL**: the HTTPS URL produced by this specification.
- **resolver**: local software performing validation and transformation.

## Syntax

The v1 syntax is intentionally a constrained host-based URI:

```abnf
s-uri       = "s:" destination
destination = authority [ path ] [ "?" query ] [ "#" fragment ]
authority   = host [ ":" port ]
```

The detailed host, port, path, query, and fragment grammar follows the target
runtime's conforming HTTPS URL parser, with the additional restrictions below.
IPv6 literals MUST use brackets, for example `s:[2001:db8::1]:8443/a`.

V1 recognizes the lowercase prefix `s:` only. Future registration of a formal
URI scheme would normally imply ASCII case-insensitive scheme matching; this
is an explicitly open compatibility question.

## Parsing and validation

A v1 resolver MUST perform these steps in order:

1. Verify that input is a string beginning with `s:`.
2. Extract a non-empty destination.
3. Reject raw whitespace, ASCII controls, backslashes, and malformed percent
   escapes.
4. Split the authority at the first `/`, `?`, or `#`.
5. Reject an empty authority, `//` syntax, userinfo, credentials, and
   percent-encoding in the authority.
6. Validate `https://` plus the destination with a conforming HTTPS URL parser.
7. Reject invalid hosts, ports, and unbracketed IPv6 literals.
8. Produce `https://` plus the original destination.

DNS labels are accepted in ASCII, Punycode, or Unicode/IDN input forms. A
resolver MAY display the browser's canonicalized host for phishing awareness,
but transformation MUST NOT invent a different destination. Implementations
SHOULD apply the platform's normal IDN safety display policy.

`localhost`, private IPv4 addresses, IPv6 literals, and single-label intranet
hosts are valid destinations. They receive no HTTP exception: their HTTPS
connection and certificate still have to succeed.

## Transformation

For every accepted input:

```text
resolve("s:" + destination) = "https://" + destination
```

Host, explicit port, path, query, fragment, letter casing, and valid escape
spelling MUST be preserved by the resolver. The receiving browser MAY perform
normal URL canonicalization during navigation.

## HTTPS requirement and downgrade prohibition

An `s:` URI identifies a secure web destination. The resolved URL MUST use the
HTTPS scheme. A resolver MUST NOT produce HTTP and MUST NOT retry an HTTPS
failure over HTTP.

The resolver's rule does not imply control over every subsequent browser
navigation. Unless integrated natively into the browser, a resolver generally
cannot prohibit a remote HTTPS response from redirecting the browser to HTTP.
Implementations MUST describe that boundary accurately.

## Examples

| Input | Result |
| --- | --- |
| `s:example.com` | `https://example.com` |
| `s:example.com:8443` | `https://example.com:8443` |
| `s:example.com/a?q=1#x` | `https://example.com/a?q=1#x` |
| `s:192.168.1.10` | `https://192.168.1.10` |
| `s:[2001:db8::1]:8443/a` | `https://[2001:db8::1]:8443/a` |
| `s:localhost:5001` | `https://localhost:5001` |

## Malformed and unsafe input

The following are invalid and MUST fail without navigation:

- empty destination: `s:`;
- nested schemes: `s:http://example.com`, `s:https://example.com`;
- dangerous schemes: `s:javascript:...`, `s:data:...`, `s:file:...`;
- credentials: `s:user@example.com`;
- malformed host, port, IPv6, percent escape, raw whitespace, or controls;
- slash form: `s://example.com`.

An implementation MUST NOT reinterpret invalid input as a search query or an
HTTP URL.

## Security considerations

The shorthand does not make a destination trustworthy. DNS compromise,
lookalike domains, IDN homographs, malicious sites, compromised certificate
authorities, browser vulnerabilities, and valid HTTPS phishing remain normal
web risks. Implementations MUST retain browser TLS certificate validation and
origin-security semantics. They MUST NOT suppress warnings or install trust
anchors.

Resolvers SHOULD avoid ambiguous URL parser behavior. In particular, v1
rejects userinfo, backslashes, encoded authority characters, and nested
schemes. The shared conformance corpus is part of the reference behavior.

## Privacy considerations

Resolution SHOULD occur locally and MUST NOT require a network intermediary.
V1 has no telemetry. Implementations MUST NOT collect destinations as a
condition of resolution. Any future measurement SHOULD be opt-in and MUST NOT
contain destination URLs or browsing history.

## Compatibility and implementation layers

- A library or CLI can guarantee only validation and the initial HTTPS URL.
- An OS handler can register literal `s:` links, transform them, and launch a
  browser; it cannot control the full browser navigation.
- Current Chromium extensions can register an omnibox keyword, yielding the
  compatibility syntax `s example.com`; they cannot register a custom URI
  scheme for arbitrary literal omnibox interception.
- A native browser implementation could preserve secure intent through the
  navigation lifecycle and provide the strongest downgrade policy.

## Browser considerations

A future browser implementation SHOULD transform before network activity,
retain the original secure-intent bit for redirects, surface meaningful HTTPS
errors, and never send the original `s:` string to search suggestions. It MUST
preserve ordinary HTTPS certificate, mixed-content, origin, cookie, referrer,
and permission behavior for the resulting origin.

## OS considerations

OS registration is platform-specific. Handlers SHOULD be user-installable,
small, auditable, and non-privileged. They MUST pass the result directly to the
user's default browser and MUST NOT embed a webview or proxy traffic.

## Open questions

- Should a future formal scheme accept `S:` case-insensitively?
- Should Unicode hosts be preserved or serialized to ASCII before handoff?
- Can browsers retain secure intent across every redirect without surprising
  compatibility costs?
- What collision and registration work is needed before standardization?
- Should native browsers allow enterprise policy to tighten host classes?

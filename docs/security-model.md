# Security model

`s:` is an assertion of secure-transport intent, not an assertion that a site
is honest or safe.

## Resolver guarantees

For accepted input, the reference resolver:

- emits a URL whose scheme is exactly `https`;
- never emits or retries `http`;
- rejects nested and dangerous schemes;
- rejects credentials, ambiguous backslashes, raw whitespace and controls,
  malformed escaping, malformed hosts and ports, and ambiguous IPv6;
- performs no network request and sends no telemetry;
- preserves host, port, path, query, and fragment text in its output.

Invalid input fails closed. It is not converted to a search query.

## Browser guarantees

After handoff, the browser performs its normal HTTPS connection, certificate
validation, HSTS processing, origin isolation, mixed-content enforcement,
cookie rules, and warnings. The resolver neither replaces nor weakens these.

The v1 adapters cannot force a browser to retain secure intent after the first
request. A site reached over HTTPS might return an HTTP redirect. The Chrome
proof of concept deliberately lacks host permissions, so it cannot observe or
block that navigation. The OS handler likewise relinquishes control after
launch. A future native browser implementation should retain a secure-intent
bit and block downgrade redirects.

## Operating-system guarantees

The OS selects and launches the registered handler. Registration can be
changed by the user or other privileged software. The handler validates the
received string and launches the default browser, but cannot attest that the
OS registration database has not been modified.

## Local destinations

`localhost`, loopback/private IP addresses, and single-label hosts are useful
and valid, but they receive no silent development exception. They must serve
HTTPS with a certificate the browser accepts. V1 has no setting that permits
HTTP fallback.

## Remaining web risks

HTTPS does not eliminate phishing, lookalike or IDN homograph domains,
malicious content, DNS attacks combined with certificate compromise, browser
vulnerabilities, or user-installed trust roots. Display surfaces should rely
on the browser's normal canonical-host and IDN safety UI.

## Privacy

There is no backend and zero telemetry. Naturally, the eventual browser, DNS
resolver, network provider, and destination server observe what ordinary HTTPS
navigation exposes; `s:` introduces no additional observer.

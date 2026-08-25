# Chromium proof-of-concept limitations

## What Manifest V3 supports

As of August 25, 2026, Chromium's extension platform exposes an omnibox API
that lets an extension register a **keyword**. Once a user types the keyword
and presses Space or Tab, subsequent input is delivered to the extension. The
manifest does not expose an API to claim arbitrary address-bar syntax or to
register a custom URI scheme with the operating system.

Official references:

- [Chrome omnibox API](https://developer.chrome.com/docs/extensions/reference/api/omnibox)
- [Manifest file format](https://developer.chrome.com/docs/extensions/reference/manifest)
- [Extension service worker basics](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/basics)

Therefore the supported v1 extension interaction is:

```text
s example.com
```

The desired literal interaction remains:

```text
s:example.com
```

The extension does not claim that the latter works in Chrome's address bar.
Literal links require the native OS handler; native address-bar parsing
requires a browser change.

## Guarantees the extension can make

The extension validates the text locally, creates only an initial HTTPS URL,
and never retries HTTP. It has no host permissions and does not inspect pages.
That narrow permission model also means it cannot monitor or block later
server-directed downgrades. A native browser implementation could carry a
secure-intent flag through redirects; an extension omnibox adapter cannot
honestly provide that guarantee.

## Alternatives evaluated

- Search-provider override can influence ordinary searches but adds broader,
  confusing behavior and may require a remote search URL. It is not used.
- New-tab override does not provide literal address-bar parsing and would be
  unnecessarily intrusive. It is not used.
- Content scripts run after navigation and cannot safely implement a URI
  parser. They are not used.
- Native messaging still requires a supported extension entry point and does
  not change omnibox parsing. It is unnecessary for v1.
- Managed browser policy may configure search providers or protocol launch
  behavior in controlled fleets, but it is not a portable public solution.
- Native OS protocol registration correctly handles clickable `s:` URIs but
  cannot force Chrome's address bar to treat typed input as that URI.

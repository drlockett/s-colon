# Standards roadmap

The long-term goal is to remove every adapter and let browsers understand
secure shorthand directly.

```text
shared resolver and corpus
            ↓
Chrome/Edge keyword proof of concept
            ↓
native desktop URI handlers
            ↓
interoperability and usability evidence
            ↓
public mini-specification
            ↓
Chromium intent/prototype discussion
            ↓
Firefox and Safari discussion
            ↓
IANA/IETF/WHATWG venue decision
            ↓
native browser parsing
```

## Evidence to collect

An experiment should establish whether people understand `s:`, whether it
reduces entry errors, how often inputs are rejected, whether custom-scheme
collisions exist, and whether secure-intent redirect blocking breaks important
sites. Research must not collect destination URLs; aggregate local counters,
if ever introduced, must be explicit opt-in.

## Interoperability milestones

1. Freeze a parser corpus covering URL edge cases and run it in every adapter.
2. Add independent implementations and fuzz the parser differential.
3. Prototype a browser parser flag that never reaches the network as `s:`.
4. Define whether secure intent survives redirects, history, copy/paste,
   bookmarks, external protocol prompts, and view-source/devtools surfaces.
5. Obtain scheme-registration and standards-community review before shipping.

## Success condition

Users type or activate `s:example.com`; the browser parses it locally as an
HTTPS navigation, preserves normal web security semantics, and blocks
automatic downgrade. No extension, desktop app, account, registry, or
resolution service is present.

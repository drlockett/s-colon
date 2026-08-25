#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
"$script_dir/build.sh" >/dev/null
resolver="$script_dir/build/S Resolver.app/Contents/MacOS/SResolver"

test "$("$resolver" --resolve 's:example.com/path?a=1#x')" = 'https://example.com/path?a=1#x'
test "$("$resolver" --resolve 's:[2001:db8::1]:8443/a')" = 'https://[2001:db8::1]:8443/a'
for unsafe in 's:http://example.com' 's:user@example.com' 's:exa_mple.com' 's:example.com bad'; do
  if "$resolver" --resolve "$unsafe" >/dev/null 2>&1; then
    echo "unsafe input was accepted: $unsafe" >&2
    exit 1
  fi
done
echo "macOS resolver smoke tests passed"

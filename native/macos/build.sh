#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
app_dir="$script_dir/build/S Resolver.app"
contents="$app_dir/Contents"

mkdir -p "$contents/MacOS"
cp "$script_dir/Info.plist" "$contents/Info.plist"
swiftc -O -framework AppKit "$script_dir/SResolver.swift" -o "$contents/MacOS/SResolver"
codesign --force --sign - "$app_dir" >/dev/null
echo "Built $app_dir"

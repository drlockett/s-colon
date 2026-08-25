#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
"$script_dir/build.sh"
source_app="$script_dir/build/S Resolver.app"
target_dir="$HOME/Applications"
target_app="$target_dir/S Resolver.app"

mkdir -p "$target_dir"
ditto "$source_app" "$target_app"
open "$target_app"
echo "Installed $target_app"
echo "Test a literal link with: open 's:example.com'"

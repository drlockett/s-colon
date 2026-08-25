#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
repo_dir=$(CDPATH= cd -- "$script_dir/../.." && pwd)
desktop_dir="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
desktop_file="$desktop_dir/s-handler.desktop"
cli="$repo_dir/cli/s.js"

mkdir -p "$desktop_dir"
sed "s|@CLI@|$cli|g" "$script_dir/s-handler.desktop.in" > "$desktop_file"
chmod +x "$cli"
update-desktop-database "$desktop_dir" 2>/dev/null || true
xdg-mime default s-handler.desktop x-scheme-handler/s
echo "Registered s: for this user. Test with: xdg-open 's:example.com'"

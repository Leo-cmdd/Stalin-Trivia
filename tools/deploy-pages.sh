#!/bin/bash
# Publish the Roarcade build to the public test link:
#   https://leo-cmdd.github.io/Stalin-Trivia/roarcade/
# GitHub Pages serves branch claude/eloquent-euler-9cyyap; the game lives there in roarcade/.
# This copies neon-arcade/ from the current checkout into that folder (without dev and design-source
# files), commits and pushes. Run it from the repo root, on main, after a change is merged.
set -euo pipefail
PAGES=claude/eloquent-euler-9cyyap
ROOT=$(git rev-parse --show-toplevel)
WT=$(mktemp -d)
SRC_SHA=$(git -C "$ROOT" rev-parse --short HEAD)
git -C "$ROOT" fetch -q origin "$PAGES"
git -C "$ROOT" worktree add -q --detach "$WT" "origin/$PAGES"
trap 'git -C "$ROOT" worktree remove --force "$WT"' EXIT
rm -rf "$WT/roarcade"
mkdir -p "$WT/roarcade"
(cd "$ROOT/neon-arcade" && tar cf - \
  --exclude='./dev' --exclude='./ui/board' --exclude='./brand/_src' --exclude='./brand/_contact-sheet*' .) \
  | (cd "$WT/roarcade" && tar xf -)
# offline cache version + file list for the service worker (needs node; skipped without it)
if command -v node >/dev/null 2>&1; then node "$ROOT/tools/build-release.js" --stamp="$WT/roarcade"; fi
cd "$WT"
git add -A roarcade
if git diff --cached --quiet; then echo "Pages already up to date"; exit 0; fi
git commit -q -m "Roarcade: sync with main $SRC_SHA"
for i in 1 2 3 4; do git push -q origin "HEAD:$PAGES" && break || sleep $((2 ** i)); done
echo "Published $SRC_SHA to https://leo-cmdd.github.io/Stalin-Trivia/roarcade/"

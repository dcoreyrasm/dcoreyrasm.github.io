#!/usr/bin/env bash
# Copies one waiting page into the site at a set time and pushes it.
# Used by .github/workflows/publish-drawing-page.yml.
set -euo pipefail

now="$(date +%s)"
at="$(date -d "$PUBLISH_AT" +%s)"
stop="$(date -d "$STOP_AT" +%s)"
[ -s "$SOURCE" ] || { echo "::error::$SOURCE is missing."; exit 1; }

if [ "$now" -ge "$stop" ]; then echo "Past the last publish time. Nothing to do."; exit 0; fi

wait=$((at - now))
if [ "$wait" -gt 3600 ]; then
  echo "Files are ready. The page goes up at $PUBLISH_AT, so nothing was published."
  exit 0
fi
if [ "$wait" -gt 0 ]; then echo "Waiting $wait seconds."; sleep "$wait"; fi

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
for attempt in 1 2 3 4 5; do
  git fetch -q origin main
  git reset -q --hard origin/main
  if [ -e "$TARGET" ]; then echo "The page is already published."; exit 0; fi
  mkdir -p "$(dirname "$TARGET")"
  cp "$SOURCE" "$TARGET"
  git add "$TARGET"
  git commit -q -m "Publish the January 3 class drawing page"
  if git push -q origin HEAD:main; then
    echo "Published."
    # Ask GitHub Pages for a fresh build too. Harmless if the site has moved.
    if [ -n "${GH_TOKEN:-}" ] && [ -n "${GITHUB_REPOSITORY:-}" ]; then
      code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 -X POST \
        -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" \
        "https://api.github.com/repos/${GITHUB_REPOSITORY}/pages/builds" || true)"
      echo "GitHub Pages build request: HTTP $code"
    fi
    exit 0
  fi
  echo "Push rejected (attempt $attempt). Trying again."
  sleep 5
done
echo "::error::Could not publish the page."
exit 1

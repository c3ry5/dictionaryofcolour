#!/usr/bin/env bash
set -euo pipefail

# Start at the PR merge SHA. A retry may already have a tagged version commit.
merge=$(git rev-parse HEAD)
for tag in $(git tag --contains "$merge" --list 'v[0-9]*'); do
  if [[ $(git show -s --format=%P "$tag^{commit}") == "$merge" &&
        $(git show -s --format=%s "$tag^{commit}") == "Release $tag" ]]; then
    git checkout --detach "$tag"
    break
  fi
done

version=$(node scripts/release-version.mjs)
tag="v$version"
if git rev-parse --verify --quiet "refs/tags/$tag" >/dev/null; then
  test "$(git rev-parse "$tag^{commit}")" = "$(git rev-parse HEAD)"
else
  npm version "$version" --no-git-tag-version --allow-same-version
  git add package.json package-lock.json
  if ! git diff --cached --quiet; then
    git -c user.name='github-actions[bot]' \
        -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
        commit -m "Release $tag" -- package.json package-lock.json
  fi
  git tag "$tag"
  echo "push=true" >> "$GITHUB_OUTPUT"
fi

node --input-type=commonjs - "$version" <<'JS'
const assert = require('node:assert/strict')
const lock = require('./package-lock.json')
for (const file of [require('./package.json'), lock, lock.packages['']]) {
  assert.equal(file.version, process.argv[2])
}
JS
echo "tag=$tag" >> "$GITHUB_OUTPUT"

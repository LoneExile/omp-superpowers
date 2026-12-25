#!/usr/bin/env bash
# Make a throwaway git repository that loads an unreleased build of this
# package in omp, instead of the copy installed on the machine. omp prefers a
# project's own .omp/plugins/ for a package installed in both places, so the
# installed plugin and omp's settings are never touched.
#
# Usage: tests/omp/make-test-repo.sh PACKAGE_DIR REPO_DIR
#   PACKAGE_DIR  an unpacked npm package (see README.md) or a checkout
#   REPO_DIR     a directory that is missing or empty
# Prints the repository's path. Exits 1, changing nothing, when REPO_DIR is not
# empty or PACKAGE_DIR has no package.json.
set -euo pipefail

if [ $# -ne 2 ]; then
  echo "usage: make-test-repo.sh PACKAGE_DIR REPO_DIR" >&2
  exit 2
fi

package=$1
repo=$2
name="@loneexile/omp-superpowers"

if [ ! -f "$package/package.json" ]; then
  echo "make-test-repo: no package.json in $package" >&2
  exit 1
fi
if [ -e "$repo" ] && { [ ! -d "$repo" ] || [ -n "$(ls -A "$repo")" ]; }; then
  echo "make-test-repo: $repo is not an empty directory" >&2
  exit 1
fi

package=$(cd "$package" && pwd -P)
mkdir -p "$repo"
repo=$(cd "$repo" && pwd -P)

git init -q -b main "$repo"
printf '.omp/\n' >> "$repo/.git/info/exclude"

plugins="$repo/.omp/plugins"
installed="$plugins/node_modules/$name"
mkdir -p "$installed"
# Only what the package ships: a checkout also holds .git, tests and scratch.
for path in package.json README.md CHANGELOG.md LICENSE .pi agents skills; do
  if [ -e "$package/$path" ]; then
    cp -R "$package/$path" "$installed/"
  fi
done

version=$(node -p 'require(process.argv[1]).version' "$installed/package.json")
printf '{\n  "name": "omp-plugins",\n  "private": true,\n  "dependencies": {\n    "%s": "%s"\n  }\n}\n' \
  "$name" "$version" > "$plugins/package.json"
printf '{ "version": 2, "plugins": {} }\n' > "$plugins/installed_plugins.json"

echo "$repo"

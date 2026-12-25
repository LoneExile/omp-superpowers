# Trying an unreleased build in omp

`make-test-repo.sh` makes a throwaway git repository that loads a build of this
package you name. omp prefers a project's own `.omp/plugins/`, so inside that
repository the build replaces the installed plugin: bootstrap, skills and
agents. Everywhere else the installed plugin keeps working, and omp's settings
do not change. CI does not run this, because a live run needs a model.

```bash
# 1. Pack the build, as npm would ship it.
tmp=$(mktemp -d)
npm pack --silent --pack-destination "$tmp"          # this checkout
# npm pack --silent --pack-destination "$tmp" @loneexile/omp-superpowers@7.0.2-omp.4
tar -xzf "$tmp"/*.tgz -C "$tmp"                      # gives $tmp/package

# 2. Make the repository, then run omp in it.
repo=$(tests/omp/make-test-repo.sh "$tmp/package" "$tmp/repo")
printf 'memory:\n  backend: "off"\nautolearn:\n  enabled: false\n' > "$tmp/quiet.yml"
omp -p --cwd "$repo" --config "$tmp/quiet.yml" --session-dir "$tmp/sessions" \
  "Let's make a react todo list"
```

- The overlay keeps test sessions out of your memory backend.
- Add the starting files and commit them before the run. `.omp/` is in the
  repository's `.git/info/exclude`, so it never shows up in `git status`.
- Judge a run by the transcripts in `--session-dir` and by the state of the
  repository, not by what the agent says it did. Each subagent has its own
  transcript, which also records its model and thinking level.
- To compare two versions, make one repository from each package and send both
  the same prompt, several times. One pass of a prompt proves little.

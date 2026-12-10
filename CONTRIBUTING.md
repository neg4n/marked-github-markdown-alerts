# Contributing

## Development Workflow

1. Enable pnpm with `corepack enable` (the version is pinned in `package.json`), then run `pnpm install` to install dependencies and set up Git hooks via Husky. The pre-commit hook runs `pnpm exec`, so npm alone is not enough
2. Create a feature branch from `main`
3. Make your changes
4. If the change affects users of the package, run `pnpm changeset` and commit the file it creates
5. Push and create a Pull Request
6. CI runs tests, linting, and type checking
7. After approval, rebase and merge to `main`

Maintainers release by merging the **Version Packages** PR and approving the
staged version on npm (`pnpm stage approve`). See [Releasing](#releasing) below.

## Changesets

A changeset is a small Markdown file in `.changeset/` that says which bump a
change needs and what goes into the changelog:

```bash
pnpm changeset
```

- `patch` - Bug fix
- `minor` - New feature
- `major` - Breaking change

Docs, tests, CI and refactors that users do not notice need no changeset. One
PR can carry several changesets. Edit the generated file before you merge: its
text becomes the CHANGELOG entry.

Commit messages do not drive versions. Conventional commits are still welcome.

## Releasing

1. **Add a changeset to your PR.** Run `pnpm changeset`, pick patch, minor or major, and write the changelog line. Commit the file in `.changeset/`.
2. **Merge the PR.** CI opens or updates a PR called **Version Packages**. It bumps `package.json`, writes `CHANGELOG.md` and deletes the used changesets. More merged changesets update the same PR.
3. **Review and merge the Version Packages PR.** It follows the same rules as any other PR (one approval, rebase merge). github-actions opened it, so you can approve it yourself. GitHub does not start `pull_request` runs for a PR that GitHub Actions opened, so the release workflow starts `test-coverage.yml` on it with `workflow_dispatch`.
4. **Approve on npm.** The merge makes CI build the package and *stage* it on npm, with provenance. CI also creates the tag (`v1.2.0`) and a GitHub release that says the version is staged, not live. The run summary lists what is waiting. Nothing is live until you approve it with 2FA:

   ```bash
   pnpm stage list                 # what is waiting
   pnpm stage download <stage-id>  # optional: inspect the exact tarball
   scripts/release.sh approve      # approves the version on main, with 2FA
   ```

   `scripts/release.sh approve` approves exactly the version in `package.json` on `main`. Use it at least for the first release: until then npm also lists the setup placeholder (`0.0.0-bootstrap.*`), and `pnpm stage approve` would offer it too. Never reject the placeholder yourself before the first release is live: for a package with no live version, npm then unpublishes the whole package and refuses the name for 24 hours. `approve` and `./init.sh` remove it once a real version is live.

   Within 30 minutes of your approval, the "staged, not live" note disappears from the GitHub release. After staging, CI starts `release-followup.yml`, which waits 30 minutes, checks npm, and starts itself again until the version is live, at most 12 times (6 hours). The wait comes from the `release-followup` environment's wait timer, which `init.sh` creates: a waiting job uses no runner and no Actions minutes, and each check takes a few seconds. Want it updated sooner, or after the 6 hours? Run `gh workflow run release.yml`.

**Rejecting a staged version.** Run `pnpm stage reject <stage-id>`. Delete the GitHub release with `gh release delete v1.2.0`, but keep the tag: it tells CI that this version number was already staged, so CI never stages it again with different contents. With immutable releases on, GitHub never lets that tag name be reused anyway. Then merge the fix with a new changeset. The next Version Packages PR moves on to the next version.

**A release run failed?** The run summary says why. `preflight` names the fix when `repository.url`, the workflow or the npm package does not match. An OIDC error in `publish` means npm does not trust the workflow for that package (a renamed repository or workflow, or an expired trust config). Run `./init.sh`, then **Re-run** the workflow. Missing tags and releases are created on the next run.

Known limits:
- A tag and a GitHub release exist from the moment CI stages a version, before anyone approves it. npm sends no approval event that CI could wait for.
- Wait timers need a public repository or a paid GitHub plan. Without one, `init.sh` warns, and the note stays until the next push to `main` or `gh workflow run release.yml`.
- In a workspace, when some planned versions already have tags and others do not, CI stages all of them and prints a warning.
- A repository that is not public gets no provenance attestations.
- npm drops a new trusted-publisher config that is not used within 2 days. `init.sh` uses it right away with the first release.
- If npm unpublishes a package anyway, it refuses the name for 24 hours, and no version number gets around that. `./init.sh` and the release workflow say until when; after that, `./init.sh` creates the package again with the next placeholder number.

## Release scripts

`scripts/release.sh` is shared byte-for-byte with the monorepo template
[good-typescript-libraries-template](https://github.com/neg4n/good-typescript-libraries-template).
After you change it, run its tests (they use fake `gh` and `npm`, and reach no
network):

```bash
bash scripts/test/release.test.sh
```

## Husky setup

This project relies on Husky for Git hooks. Husky is installed as a dev dependency, so
the hooks have to be configured locally:

- `pnpm install` runs the `prepare` lifecycle script, which invokes
  Husky and writes the hooks into `.git/hooks`.
- The `prepare` script also runs automatically before `pnpm publish`, `pnpm pack`, and
  when installing the project from a Git URL. This ensures the hooks are present for
  contributors and before release builds are created.
- Unlike `postinstall`, `prepare` is skipped for consumers installing the published
  package from the npm registry. That keeps end users from needing Husky (or other dev
  tooling) in their production environments **across all package managers**.

## Code Quality

All code must pass:
- TypeScript type checking
- Ultracite linting (oxlint) and formatting (oxfmt)
- Test coverage requirements
- Pre-commit hooks

## Pull Request Guidelines

- Use descriptive titles and descriptions
- Keep changes focused and atomic
- Add a changeset when users of the package will notice the change
- Ensure all CI checks pass
- Request review from maintainers
- Rebase before merging to maintain linear history

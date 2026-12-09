# Changesets

Every PR that changes what the package ships needs a changeset:

```bash
pnpm changeset
```

Pick `patch` for fixes, `minor` for new components or props, `major` for breaking changes.
On merge to `main`, the release workflow bumps the version, updates `CHANGELOG.md` and publishes to GitHub Packages.

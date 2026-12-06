# github-profile-engine

A small TypeScript project that fetches public GitHub profile data through the GraphQL API and renders a terminal-style SVG profile README

## Features

- Profile metadata and account age
- Public, non-fork repository count
- Stars and forks across the 100 most-starred owned public repositories returned by the query
- Contribution totals for the rolling last year
- Language aggregation based on repository language byte sizes
- Top repositories
- Contribution heatmap
- Automated refresh every six hours through GitHub Actions

## Local development

Requirements: Node.js 22+ and npm.

```bash
npm install
cp .env.example .env
# Set GITHUB_TOKEN in your shell; do not commit .env
npm run build
GITHUB_TOKEN=... GITHUB_USERNAME=Nikbelini npm run generate
```

Generated files:

- `dist/terminal.svg`
- `dist/stats.json`

## GitHub Actions setup

1. Create a repository named `github-profile-engine`.
2. Push this project to its `main` branch.
3. In **Settings → Secrets and variables → Actions**, add `PROFILE_TOKEN`.
4. Use a fine-grained token scoped to this repository's owner/account with read access to public profile and repository metadata. Add `read:user` only if you need private contribution counts and have enabled sharing of private contribution counts in GitHub settings.
5. Run **Generate profile terminal** manually once.
6. The SVG will be committed to `dist/terminal.svg`.

The profile README embeds:

```md
<img src="https://raw.githubusercontent.com/Nikbelini/github-profile-engine/main/dist/terminal.svg" width="100%" alt="GitHub terminal statistics" />
```

## Data notes

- This is scheduled generation, not a live stream. The default workflow refreshes every six hours and can also be run manually.
- The GraphQL query fetches at most 100 owned public non-fork repositories, sorted by stars. The repository count is the account's total public non-fork repository count, but aggregate stars/languages/top repositories are based on the returned set.
- GitHub contribution totals follow GitHub's contribution definitions and visibility settings.
- Language percentages are relative to the language bytes found in the fetched repositories, not time spent coding.
- The generated `stats.json` is public. Do not add private repository data or sensitive information to it.


## Local Commands
```bash
npm init -y
npm install typescript @types/node --save-dev
npx tsc --init
```
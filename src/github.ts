import type { GitHubProfileResponse, ProfileStats, GitHubLanguage } from "./types.js";

const GRAPHQL_ENDPOINT = "https://api.github.com/graphql";

const QUERY = `
query Profile($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    name
    bio
    avatarUrl
    url
    createdAt
    followers { totalCount }
    repositories(
      first: 100
      ownerAffiliations: OWNER
      privacy: PUBLIC
      isFork: false
      orderBy: { field: STARGAZERS, direction: DESC }
    ) {
      totalCount
      nodes {
        name
        description
        url
        stargazerCount
        forkCount
        updatedAt
        primaryLanguage { name color }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { date contributionCount color }
        }
      }
    }
  }
}`;

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export async function fetchProfileStats(): Promise<ProfileStats> {
  const token = requiredEnv("GITHUB_TOKEN");
  const login = process.env.GITHUB_USERNAME ?? "Nikbelini";
  const now = new Date();
  const from = new Date(now);
  from.setUTCFullYear(from.getUTCFullYear() - 1);

  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "github-profile-engine"
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { login, from: from.toISOString(), to: now.toISOString() }
    })
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL request failed: HTTP ${response.status} ${response.statusText}`);
  }

  const payload = await response.json() as {
    data?: GitHubProfileResponse;
    errors?: Array<{ message: string }>;
  };

  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${payload.errors.map((e) => e.message).join("; ")}`);
  }
  if (!payload.data?.user) {
    throw new Error(`GitHub user "${login}" was not found or is not accessible.`);
  }

  const user = payload.data.user;
  const languageMap = new Map<string, GitHubLanguage>();

  for (const repo of user.repositories.nodes) {
    for (const edge of repo.languages.edges) {
      const current = languageMap.get(edge.node.name);
      languageMap.set(edge.node.name, {
        name: edge.node.name,
        color: edge.node.color ?? current?.color ?? "#8b949e",
        size: (current?.size ?? 0) + edge.size
      });
    }
  }

  const languages = [...languageMap.values()]
    .sort((a, b) => b.size - a.size)
    .slice(0, 6);

  const repositories = user.repositories.nodes;
  const contributionDays = user.contributionsCollection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays);

  return {
    login: user.login,
    displayName: user.name ?? user.login,
    bio: user.bio ?? "Software Engineer · AI/ML Researcher",
    avatarUrl: user.avatarUrl,
    profileUrl: user.url,
    createdAt: user.createdAt,
    repositoryCount: user.repositories.totalCount,
    totalStars: repositories.reduce((sum, repo) => sum + repo.stargazerCount, 0),
    totalForks: repositories.reduce((sum, repo) => sum + repo.forkCount, 0),
    commits: user.contributionsCollection.totalCommitContributions,
    issues: user.contributionsCollection.totalIssueContributions,
    pullRequests: user.contributionsCollection.totalPullRequestContributions,
    reviews: user.contributionsCollection.totalPullRequestReviewContributions,
    contributions: user.contributionsCollection.contributionCalendar.totalContributions,
    languages,
    topRepositories: repositories.slice(0, 5),
    contributionDays
  };
}

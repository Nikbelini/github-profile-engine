export interface GitHubLanguage {
    name: string;
    color: string | null;
    size: number;
}

export interface GitHubRepository {
    name: string;
    description: string | null;
    url: string;
    stargazerCount: number;
    forkCount: number;
    updatedAt: string;
    primaryLanguage: { name: string; color: string | null } | null;
    languages: { edges: Array<{ size: number; node: { name: string; color: string | null } }> };
}

export interface ContributionDay {
    date: string;
    contributionCount: number;
    color: string;
}

export interface GitHubProfileResponse {
    user: {
        login: string;
        name: string | null;
        bio: string | null;
        avatarUrl: string;
        url: string;
        createdAt: string;
        followers: { totalCount: number };
        repositories: {
            totalCount: number;
            nodes: GitHubRepository[];
        };
        contributionsCollection: {
            totalCommitContributions: number;
            totalIssueContributions: number;
            totalPullRequestContributions: number;
            totalPullRequestReviewContributions: number;
            contributionCalendar: {
                totalContributions: number;
                weeks: Array<{ contributionDays: ContributionDay[] }>;
            };
        };
    };
}

export interface ProfileStats {
    login: string;
    displayName: string;
    bio: string;
    avartarUrl: string;
    profileUrl: string;
    createdAt: string;
    repositoryCount: number;
    totalStars: number;
    totalForks: number;
    commits: number;
    issues: number;
    pullRequests: number;
    reviews: number;
    contributions: number;
    languages: GitHubLanguage[];
    topRepositories: GitHubRepository[];
    contributionDays: ContributionDay[];
}
import "server-only";
import { cacheLife } from "next/cache";

type ContributionLevel =
  | "NONE"
  | "FIRST_QUARTILE"
  | "SECOND_QUARTILE"
  | "THIRD_QUARTILE"
  | "FOURTH_QUARTILE";

export type Repo = {
  name: string;
  url: string;
  description: string | null;
  stargazerCount: number;
  primaryLanguage: { name: string; color: string | null } | null;
};

export type Contribution = {
  date: string;
  count: number;
  level: number;
};

const contributionLevels: ContributionLevel[] = [
  "NONE",
  "FIRST_QUARTILE",
  "SECOND_QUARTILE",
  "THIRD_QUARTILE",
  "FOURTH_QUARTILE",
];

// https://docs.github.com/en/graphql/reference/objects#user
const query = `
  query ($username: String!) {
    user(login: $username) {
      contributionsCollection {
        contributionCalendar {
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
      repositories(
        first: 24
        isLocked: false
        isFork: false
        ownerAffiliations: OWNER
        privacy: PUBLIC
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        nodes {
          name
          url
          description
          stargazerCount
          primaryLanguage {
            name
            color
          }
        }
      }
    }
  }
`;

type Response = {
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          weeks: Array<{
            contributionDays: Array<{
              date: string;
              contributionCount: number;
              contributionLevel: ContributionLevel;
            }>;
          }>;
        };
      };
      repositories: { nodes: Array<Repo | null> | null };
    } | null;
  };
  errors?: Array<{ message: string }>;
};

/** The past year of contributions (oldest first) and the most-starred public repos, in one GraphQL request. */
export const getGitHubData = async (): Promise<{
  contributions: Contribution[];
  repos: Repo[];
}> => {
  "use cache: remote";
  cacheLife("minutes");

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        authorization: `bearer ${process.env.GITHUB_TOKEN}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables: { username: process.env.NEXT_PUBLIC_GITHUB_USERNAME },
      }),
    });

    if (!response.ok) {
      throw new Error(`GitHub request failed: ${response.status}`);
    }

    const { data, errors }: Response = await response.json();
    if (!data?.user) {
      throw new Error(errors?.map((error) => error.message).join("; ") ?? "User not found");
    }

    const { weeks } = data.user.contributionsCollection.contributionCalendar;

    return {
      contributions: weeks.flatMap((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: Math.max(contributionLevels.indexOf(day.contributionLevel), 0),
        })),
      ),
      repos: (data.user.repositories.nodes ?? []).filter((repo): repo is Repo => repo != null),
    };
  } catch (error) {
    console.error("[projects/github] Failed to fetch GitHub data:", error);
    return { contributions: [], repos: [] };
  }
};

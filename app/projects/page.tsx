import { IconStar } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { ActivityCalendar } from "@/components/activity-calendar";
import { PageTitle } from "@/components/layout/page-title";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCount, formatNumber } from "@/lib/format";
import { createMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

import { getGitHubData } from "./github";

export const metadata = createMetadata({
  title: "Projects",
  description: `Most-starred repositories by @${process.env.NEXT_PUBLIC_GITHUB_USERNAME} on GitHub`,
  canonical: "/projects",
});

const sectionHeadingClassName = "section-heading";

const Page = async () => {
  // don't fail the entire site build if the required config for this page is missing, just return a 404 since this page
  // would be mostly blank anyways.
  if (!process.env.GITHUB_TOKEN) {
    console.error("[/projects] I can't fetch anything from GitHub without 'GITHUB_TOKEN' set!");
    notFound();
  }

  const { contributions, repos } = await getGitHubData();

  return (
    <>
      <PageTitle canonical="/projects">Projects</PageTitle>

      <div className="flex flex-col gap-section">
        <section aria-labelledby="activity">
          <h2 id="activity" className={sectionHeadingClassName}>
            Activity
          </h2>
          {contributions.length > 0 ? (
            <ActivityCalendar data={contributions} />
          ) : (
            <p className="text-muted-foreground">Unable to load contribution data right now.</p>
          )}
        </section>

        <section aria-labelledby="repositories">
          <h2 id="repositories" className={sectionHeadingClassName}>
            Repositories
          </h2>
          {repos.length > 0 ? (
            <ul className="flex flex-col gap-list sm:gap-[calc(var(--spacing-list)+2px)]">
              {repos.map((repo) => (
                <li key={repo.name} className="flex items-baseline gap-4 sm:relative sm:block">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group min-w-0 flex-1 max-sm:line-clamp-2 sm:block"
                  >
                    <span className="underline decoration-transparent decoration-1 underline-offset-2 transition-[text-decoration-color] duration-120 ease-out group-hover:decoration-foreground max-sm:mr-0.5 sm:block sm:pr-22">
                      {repo.name}
                    </span>
                    {repo.description && (
                      <>
                        {" "}
                        <span className="text-muted-foreground sm:block sm:text-sm">
                          {repo.description}
                        </span>
                      </>
                    )}
                  </a>
                  {/* a fixed-width cell on every row keeps the star counts right-aligned and the dots in one column;
                      on sm+ it sits in the name's corner so descriptions can run the full width */}
                  <span className="flex w-18 shrink-0 items-center justify-end gap-2 sm:absolute sm:top-0 sm:right-0 sm:h-[1lh]">
                    {repo.stargazerCount > 0 && (
                      <a
                        href={`${repo.url}/stargazers`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={formatCount(repo.stargazerCount, "star")}
                        aria-label={formatCount(repo.stargazerCount, "star")}
                        className="inline-flex items-center gap-1 text-muted-foreground tabular-nums transition-colors duration-120 ease-out hover:text-foreground"
                      >
                        <IconStar className="size-3" aria-hidden="true" />
                        {formatNumber(repo.stargazerCount)}
                      </a>
                    )}
                    {/* repos GitHub can't classify get a hollow ring so every row keeps a mark */}
                    <Tooltip>
                      <TooltipTrigger
                        openOnTap
                        render={
                          <button
                            type="button"
                            className={cn(
                              "hit-area relative size-2 shrink-0 cursor-default rounded-full focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground",
                              repo.primaryLanguage
                                ? "bg-(--language-color,currentColor) text-muted-foreground/50"
                                : "border border-muted-foreground",
                            )}
                            style={{
                              ["--language-color" as string]:
                                repo.primaryLanguage?.color ?? undefined,
                            }}
                          >
                            <span className="sr-only">
                              {repo.primaryLanguage?.name ?? "Unknown language"}
                            </span>
                          </button>
                        }
                      />
                      <TooltipContent>
                        {repo.primaryLanguage?.name ?? "Unknown language"}
                      </TooltipContent>
                    </Tooltip>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">Unable to load repository data right now.</p>
          )}
          <a
            href={`https://github.com/${process.env.NEXT_PUBLIC_GITHUB_USERNAME}?tab=repositories&type=source&sort=stargazers`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-stack inline-block text-muted-foreground link-subtle"
          >
            All repositories<span aria-hidden="true">&nbsp;↗</span>
          </a>
        </section>
      </div>
    </>
  );
};

export default Page;

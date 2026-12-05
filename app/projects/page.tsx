import { IconStar } from "@tabler/icons-react";
import { notFound } from "next/navigation";

import { ActivityCalendar } from "@/components/activity-calendar";
import { PageTitle } from "@/components/layout/page-title";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { createMetadata } from "@/lib/metadata";

import { getContributions, getRepos } from "./github";

export const metadata = createMetadata({
  title: "Projects",
  description: `Most-starred repositories by @${process.env.NEXT_PUBLIC_GITHUB_USERNAME} on GitHub`,
  canonical: "/projects",
});

const sectionHeadingClassName = "section-heading";
const numberFormat = new Intl.NumberFormat(process.env.NEXT_PUBLIC_SITE_LOCALE);

const Page = async () => {
  // don't fail the entire site build if the required config for this page is missing, just return a 404 since this page
  // would be mostly blank anyways.
  if (!process.env.GITHUB_TOKEN) {
    console.error("[/projects] I can't fetch anything from GitHub without 'GITHUB_TOKEN' set!");
    notFound();
  }

  // fetch the repos and contributions in parallel
  const [contributions, repos] = await Promise.all([getContributions(), getRepos()]);

  return (
    <>
      <PageTitle canonical="/projects">Projects</PageTitle>

      <div className="flex flex-col gap-section">
        <section aria-labelledby="activity">
          <h2 id="activity" className={sectionHeadingClassName}>
            Activity
          </h2>
          {contributions.length > 0 ? (
            <ActivityCalendar data={contributions} noun="contribution" />
          ) : (
            <p className="text-muted-foreground">Unable to load contribution data right now.</p>
          )}
        </section>

        <section aria-labelledby="repositories">
          <h2 id="repositories" className={sectionHeadingClassName}>
            Repositories
          </h2>
          {repos && repos.length > 0 ? (
            <ul className="flex flex-col gap-list">
              {repos.map((repo) => (
                <li key={repo.name} className="flex items-baseline gap-4">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group min-w-0 flex-1"
                  >
                    {repo.name}
                    {repo.description && (
                      <>
                        {" "}
                        <span className="text-muted-foreground transition-colors duration-120 ease-out group-hover:text-foreground">
                          {repo.description}
                        </span>
                      </>
                    )}
                  </a>
                  {/* a fixed-width cell on every row keeps the star counts right-aligned and the dots in one column */}
                  <span className="flex w-18 shrink-0 items-center justify-end gap-2">
                    {repo.stargazerCount > 0 && (
                      <a
                        href={`${repo.url}/stargazers`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`${numberFormat.format(repo.stargazerCount)} ${repo.stargazerCount === 1 ? "star" : "stars"}`}
                        className="inline-flex items-center gap-1 text-muted-foreground tabular-nums transition-colors duration-120 ease-out hover:text-foreground"
                      >
                        <IconStar className="size-3" aria-hidden="true" />
                        {numberFormat.format(repo.stargazerCount)}
                      </a>
                    )}
                    {/* repos GitHub can't classify get a grey dot so every row keeps one */}
                    <Tooltip>
                      <TooltipTrigger
                        openOnTap
                        render={
                          <span
                            className="size-2 shrink-0 rounded-full bg-(--language-color,currentColor) text-muted-foreground/50"
                            style={{
                              ["--language-color" as string]:
                                repo.primaryLanguage?.color ?? undefined,
                            }}
                          >
                            <span className="sr-only">
                              {repo.primaryLanguage?.name ?? "Unknown language"}
                            </span>
                          </span>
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

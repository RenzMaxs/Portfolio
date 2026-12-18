/*
  What this file does:
  A small panel with LIVE information about a GitHub repository: stars, forks, main language and the
  date of the last update. The data comes from the free GitHub API (see hooks/useGitHubRepo.ts).
  While it loads, it says so. If GitHub cannot be reached, it shows a friendly message and the page keeps working.

  Tailwind classes used here:
    grid grid-cols-2 sm:grid-cols-4 = a grid: 2 columns, and 4 columns from the "sm" screen size up
    gap-3                            = space between the items
*/

import { useGitHubRepo } from "../hooks/useGitHubRepo";

interface GitHubInfoProps {
  username: string; // the GitHub username, for example "renzmaxs"
  repo: string; // the repository name, for example "quintet"
}

// Turn "2026-11-27T10:00:00Z" into a readable date like "Nov 27, 2026".
function formatDate(value: string | null): string {
  if (value === null) return "Unknown";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function GitHubInfo({ username, repo }: GitHubInfoProps) {
  const state = useGitHubRepo(username, repo);

  return (
    <section aria-label="Live info from GitHub" className="mt-6 border border-line bg-surface p-4">
      <h3 className="text-2xl">GitHub info</h3>

      {state.status === "loading" && (
        <p role="status" className="mt-2 text-sm text-muted">
          Loading info from GitHub...
        </p>
      )}

      {state.status === "error" && (
        <p className="mt-2 text-sm text-muted">
          GitHub info is not available right now. This can happen when you are offline or GitHub is busy. The project
          still works. Try again later.
        </p>
      )}

      {state.status === "ok" && (
        <>
          {state.info.description !== null && <p className="mt-2 text-sm text-muted">{state.info.description}</p>}
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <dt className="font-display text-lg tracking-wider text-accent uppercase">Stars</dt>
              <dd>{state.info.stars}</dd>
            </div>
            <div>
              <dt className="font-display text-lg tracking-wider text-accent uppercase">Forks</dt>
              <dd>{state.info.forks}</dd>
            </div>
            <div>
              <dt className="font-display text-lg tracking-wider text-accent uppercase">Language</dt>
              <dd>{state.info.language ?? "Unknown"}</dd>
            </div>
            <div>
              <dt className="font-display text-lg tracking-wider text-accent uppercase">Last update</dt>
              <dd>{formatDate(state.info.pushedAt)}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  );
}

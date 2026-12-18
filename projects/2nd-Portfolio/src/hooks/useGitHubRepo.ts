/*
  What this file does:
  A hook that asks the free public GitHub REST API for live information about one repository
  (stars, forks, language, last update). It needs no key and no server of our own.
  It is built to NEVER break the page:
    - every step is inside try/catch, and the request has a time limit of 8 seconds,
    - if anything goes wrong (no internet, wrong repo name, GitHub says "too many requests"), it gives
      { status: "error" } and the page shows a friendly message instead,
    - the answer is kept in localStorage for 10 minutes, so we do not ask GitHub again and again
      (GitHub allows only about 60 requests per hour per visitor without a key).
*/

import { useEffect, useState } from "react";
import { safeGetJSON, safeSetJSON } from "../lib/safeStorage";

export interface GitHubRepoInfo {
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string | null; // the date of the last update, as text
  htmlUrl: string; // the address of the repository page
}

export type GitHubRepoState =
  | { status: "loading" }
  | { status: "ok"; info: GitHubRepoInfo }
  | { status: "error" };

const CACHE_MS = 10 * 60 * 1000; // keep the answer for 10 minutes
const TIMEOUT_MS = 8000; // give up after 8 seconds

// The answer from the internet is "unknown" until we check it. This function checks it and
// gives back clean data, or null when something is missing.
function readRepo(data: unknown): GitHubRepoInfo | null {
  if (typeof data !== "object" || data === null) return null;
  const record = data as Record<string, unknown>;

  const stars = record.stargazers_count;
  const forks = record.forks_count;
  const htmlUrl = record.html_url;
  if (typeof stars !== "number" || typeof forks !== "number" || typeof htmlUrl !== "string") return null;

  const text = (value: unknown): string | null => (typeof value === "string" ? value : null);

  return {
    description: text(record.description),
    stars,
    forks,
    language: text(record.language),
    pushedAt: text(record.pushed_at),
    htmlUrl,
  };
}

// The same check for the answer we saved ourselves (it already has our own field names).
function readSavedInfo(data: unknown): GitHubRepoInfo | null {
  if (typeof data !== "object" || data === null) return null;
  const record = data as Record<string, unknown>;

  if (typeof record.stars !== "number" || typeof record.forks !== "number" || typeof record.htmlUrl !== "string") {
    return null;
  }
  const text = (value: unknown): string | null => (typeof value === "string" ? value : null);

  return {
    description: text(record.description),
    stars: record.stars,
    forks: record.forks,
    language: text(record.language),
    pushedAt: text(record.pushedAt),
    htmlUrl: record.htmlUrl,
  };
}

export function useGitHubRepo(username: string, repo: string): GitHubRepoState {
  const [state, setState] = useState<GitHubRepoState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false; // becomes true when the component goes away
    const controller = new AbortController(); // lets us stop the request
    const cacheKey = `rdm-github-${username}-${repo}`;

    // 1) Is there a fresh saved answer? We check it again, because saved data cannot be trusted.
    const cached = safeGetJSON<unknown>(cacheKey, null);
    if (typeof cached === "object" && cached !== null) {
      const entry = cached as Record<string, unknown>;
      const info = readSavedInfo(entry.info);
      if (typeof entry.time === "number" && Date.now() - entry.time < CACHE_MS && info !== null) {
        setState({ status: "ok", info });
        return;
      }
    }

    // 2) Ask GitHub.
    setState({ status: "loading" });
    const timeout = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
    const url = `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo)}`;

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        const info = readRepo(data);
        if (info === null) throw new Error("Unexpected answer from GitHub");
        safeSetJSON(cacheKey, { time: Date.now(), info });
        if (!cancelled) setState({ status: "ok", info });
      })
      .catch(() => {
        // Any problem ends here. The page keeps working and shows a friendly message.
        if (!cancelled) setState({ status: "error" });
      })
      .finally(() => window.clearTimeout(timeout));

    // Cleanup: stop the request and ignore its answer if the component goes away.
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [username, repo]);

  return state;
}

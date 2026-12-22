const BASE_URL = "https://api.github.com";
const REQUEST_TIMEOUT_MS = 10000;

async function requestGitHub(
  path,
  { etag = null, notFoundMessage = "Resource not found on GitHub." } = {},
) {
  const headers = {
    "User-Agent": "github-activity-cli",
    Accept: "application/vnd.github+json",
  };

  if (etag) {
    headers["If-None-Match"] = etag;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error?.name === "TimeoutError") {
      throw new Error("Request to GitHub API timed out. Please try again.");
    }
    throw new Error(
      `Network error while contacting GitHub API: ${error.message}`,
    );
  }

  const nextEtag = response.headers.get("etag");
  const rateLimitRemaining = response.headers.get("x-ratelimit-remaining");

  if (response.status === 304) {
    return {
      notModified: true,
      data: null,
      etag: nextEtag ?? etag,
      rateLimitRemaining,
    };
  }

  if (response.status === 404) {
    throw new Error(notFoundMessage);
  }

  if (response.status === 403 || response.status === 429) {
    if (rateLimitRemaining === "0" || response.status === 429) {
      const resetHeader = response.headers.get("x-ratelimit-reset");
      if (resetHeader) {
        const resetTimeMs = Number(resetHeader) * 1000;
        if (Number.isFinite(resetTimeMs)) {
          const minutesLeft = Math.max(
            1,
            Math.ceil((resetTimeMs - Date.now()) / 60000),
          );
          throw new Error(
            `GitHub API rate limit exceeded. Try again in about ${minutesLeft} minute(s).`,
          );
        }
      }
      throw new Error(
        "GitHub API rate limit exceeded. Please try again later.",
      );
    }
    throw new Error(`GitHub API denied the request (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const statusSuffix = response.statusText ? ` ${response.statusText}` : "";
    throw new Error(
      `GitHub API request failed (HTTP ${response.status}${statusSuffix}).`,
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Failed to parse JSON response from GitHub API.");
  }

  return {
    notModified: false,
    data,
    etag: nextEtag,
    rateLimitRemaining,
  };
}

export async function fetchUserEvents(username, { etag = null } = {}) {
  const encoded = encodeURIComponent(username);
  const result = await requestGitHub(`/users/${encoded}/events`, {
    etag,
    notFoundMessage: `GitHub user "${username}" was not found.`,
  });

  if (!result.notModified && !Array.isArray(result.data)) {
    throw new Error(
      "Unexpected response from GitHub API: expected a list of events.",
    );
  }

  return result;
}

export async function fetchUserProfile(username, { etag = null } = {}) {
  const encoded = encodeURIComponent(username);
  const result = await requestGitHub(`/users/${encoded}`, {
    etag,
    notFoundMessage: `GitHub user "${username}" was not found.`,
  });

  if (
    !result.notModified &&
    (!result.data ||
      typeof result.data !== "object" ||
      Array.isArray(result.data))
  ) {
    throw new Error(
      "Unexpected response from GitHub API: expected a user profile object.",
    );
  }

  return result;
}

export async function fetchUserRepos(username, { etag = null } = {}) {
  const encoded = encodeURIComponent(username);
  const result = await requestGitHub(
    `/users/${encoded}/repos?sort=updated&per_page=3`,
    {
      etag,
      notFoundMessage: `GitHub user "${username}" was not found.`,
    },
  );

  if (!result.notModified && !Array.isArray(result.data)) {
    throw new Error(
      "Unexpected response from GitHub API: expected a list of repositories.",
    );
  }

  return result;
}

#!/usr/bin/env node
import { parseArgs, usageText } from "./src/args.js";
import { readCache, writeCache } from "./src/cache.js";
import {
  fetchUserEvents,
  fetchUserProfile,
  fetchUserRepos,
} from "./src/github.js";
import {
  filterEvents,
  formatActivityLines,
  formatAvailableTypes,
  formatHeader,
  formatProfile,
  formatSummary,
} from "./src/formatter.js";

async function loadWithCache(cacheKey, fetcher, { noCache, isValid }) {
  const cached = noCache ? null : await readCache(cacheKey);
  const hasValidCache = Boolean(cached && isValid(cached.data));

  if (hasValidCache && cached.isFresh) {
    return { data: cached.data, source: "cache", rateLimitRemaining: null };
  }

  const etag = hasValidCache ? cached.etag : null;
  const result = await fetcher({ etag });

  if (result.notModified && hasValidCache) {
    await writeCache(cacheKey, cached.data, result.etag ?? cached.etag);
    return {
      data: cached.data,
      source: "revalidated",
      rateLimitRemaining: result.rateLimitRemaining,
    };
  }

  if (result.notModified) {
    const fresh = await fetcher({ etag: null });
    if (!isValid(fresh.data)) {
      throw new Error("Unexpected response from GitHub API.");
    }
    await writeCache(cacheKey, fresh.data, fresh.etag);
    return {
      data: fresh.data,
      source: "live",
      rateLimitRemaining: fresh.rateLimitRemaining,
    };
  }

  await writeCache(cacheKey, result.data, result.etag);
  return {
    data: result.data,
    source: "live",
    rateLimitRemaining: result.rateLimitRemaining,
  };
}

try {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    console.log(usageText);
    process.exit(0);
  }

  const tasks = [
    loadWithCache(
      `events:${options.userName}`,
      ({ etag }) => fetchUserEvents(options.userName, { etag }),
      { noCache: options.noCache, isValid: Array.isArray },
    ),
  ];

  if (options.profile) {
    tasks.push(
      loadWithCache(
        `profile:${options.userName}`,
        ({ etag }) => fetchUserProfile(options.userName, { etag }),
        {
          noCache: options.noCache,
          isValid: (d) =>
            Boolean(d && typeof d === "object" && !Array.isArray(d)),
        },
      ),
      loadWithCache(
        `repos:${options.userName}`,
        ({ etag }) => fetchUserRepos(options.userName, { etag }),
        { noCache: options.noCache, isValid: Array.isArray },
      ),
    );
  }

  const [eventsResult, profileResult, reposResult] = await Promise.all(tasks);

  if (options.profile && profileResult) {
    console.log(formatProfile(profileResult.data, reposResult?.data ?? []));
    console.log("");
  }

  const allEvents = eventsResult.data;
  console.log(formatHeader(options.userName, eventsResult.source));

  if (allEvents.length === 0) {
    console.log("No recent public activity found.");
  } else {
    const { items, totalMatched } = filterEvents(allEvents, {
      type: options.type,
      limit: options.limit,
    });

    if (items.length === 0) {
      console.log(`No events matching type "${options.type}".`);
      console.log(
        `Available types in recent activity: ${formatAvailableTypes(allEvents).join(", ")}`,
      );
    } else {
      console.log(formatActivityLines(items).join("\n"));
      console.log("");
      console.log(
        formatSummary(items, {
          totalFetched: allEvents.length,
          totalMatched,
          typeFilter: options.type,
        }),
      );
    }
  }

  const remaining = [eventsResult, profileResult, reposResult]
    .filter(Boolean)
    .map((r) =>
      r.rateLimitRemaining !== null ? Number(r.rateLimitRemaining) : null,
    )
    .filter((n) => n !== null && Number.isFinite(n));

  if (remaining.length > 0 && Math.min(...remaining) <= 10) {
    console.error(
      `Warning: Only ${Math.min(...remaining)} GitHub API request(s) remaining in this hour.`,
    );
  }
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}

const colorsEnabled = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
const wrap = (code, text) =>
  colorsEnabled ? `\x1b[${code}m${text}\x1b[0m` : String(text);

const c = {
  bold: (t) => wrap("1", t),
  dim: (t) => wrap("2", t),
  cyan: (t) => wrap("36", t),
  green: (t) => wrap("32", t),
  yellow: (t) => wrap("33", t),
  magenta: (t) => wrap("35", t),
};

const TYPE_ALIASES = {
  pr: "pullrequest",
  star: "watch",
  comment: "issuecomment",
};

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function shortEventName(type) {
  return String(type ?? "Unknown").replace(/Event$/, "");
}

export function normalizeEventType(value) {
  const cleaned = String(value)
    .trim()
    .toLowerCase()
    .replace(/[-_\s]+/g, "")
    .replace(/event$/, "");
  return TYPE_ALIASES[cleaned] ?? cleaned;
}

export function filterEvents(events, { type = null, limit = null } = {}) {
  let matched = events;

  if (type) {
    const target = normalizeEventType(type);
    matched = events.filter(
      (event) => normalizeEventType(event.type) === target,
    );
  }

  const totalMatched = matched.length;
  const items = limit !== null ? matched.slice(0, limit) : matched;

  return { items, totalMatched };
}

export function formatAvailableTypes(events) {
  const names = new Set(events.map((event) => shortEventName(event.type)));
  return [...names].sort();
}

function formatRelativeTime(isoDate) {
  if (!isoDate) return "";
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return "";

  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return "just now";

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;

  return `${Math.floor(diffDays / 365)}y ago`;
}

function formatEventMessage(event) {
  const repoName = event.repo?.name ?? "unknown repository";
  const repo = c.cyan(repoName);
  const payload = event.payload ?? {};

  switch (event.type) {
    case "PushEvent": {
      const branch =
        typeof payload.ref === "string"
          ? payload.ref.replace(/^refs\/heads\//, "")
          : null;
      const commitCount =
        typeof payload.size === "number"
          ? payload.size
          : Array.isArray(payload.commits)
            ? payload.commits.length
            : typeof payload.distinct_size === "number"
              ? payload.distinct_size
              : null;
      const branchSuffix = branch ? ` ${c.dim(`(${branch})`)}` : "";
      if (commitCount !== null && commitCount > 0) {
        return `Pushed ${c.green(commitCount)} commit${commitCount === 1 ? "" : "s"} to ${repo}${branchSuffix}`;
      }
      return `Pushed changes to ${repo}${branchSuffix}`;
    }

    case "IssuesEvent": {
      const num = payload.issue?.number ? ` #${payload.issue.number}` : "";
      if (payload.action === "opened") {
        return `Opened a new issue${num} in ${repo}`;
      }
      const action = capitalize(payload.action ?? "updated");
      return `${action} issue${num} in ${repo}`;
    }

    case "IssueCommentEvent": {
      const num = payload.issue?.number ? ` #${payload.issue.number}` : "";
      const target = payload.issue?.pull_request ? "pull request" : "issue";
      if (payload.action === "deleted") {
        return `Deleted a comment on ${target}${num} in ${repo}`;
      }
      if (payload.action === "edited") {
        return `Edited a comment on ${target}${num} in ${repo}`;
      }
      return `Commented on ${target}${num} in ${repo}`;
    }

    case "PullRequestEvent": {
      const num = payload.pull_request?.number ?? payload.number;
      const numText = num ? ` #${num}` : "";
      if (payload.action === "closed" && payload.pull_request?.merged) {
        return `Merged pull request${numText} in ${repo}`;
      }
      const action = capitalize(payload.action ?? "updated");
      return `${action} pull request${numText} in ${repo}`;
    }

    case "PullRequestReviewEvent": {
      const num = payload.pull_request?.number
        ? ` #${payload.pull_request.number}`
        : "";
      return `Reviewed pull request${num} in ${repo}`;
    }

    case "PullRequestReviewCommentEvent": {
      const num = payload.pull_request?.number
        ? ` #${payload.pull_request.number}`
        : "";
      return `Commented on pull request review${num} in ${repo}`;
    }

    case "WatchEvent":
      return `Starred ${repo}`;

    case "ForkEvent": {
      const forkName = payload.forkee?.full_name;
      return `Forked ${repo}${forkName ? ` to ${c.dim(forkName)}` : ""}`;
    }

    case "CreateEvent": {
      const refType = payload.ref_type ?? "item";
      if (refType === "repository") {
        return `Created repository ${repo}`;
      }
      const refName = payload.ref ? ` ${c.yellow(payload.ref)}` : "";
      return `Created ${refType}${refName} in ${repo}`;
    }

    case "DeleteEvent": {
      const refType = payload.ref_type ?? "item";
      const refName = payload.ref ? ` ${c.yellow(payload.ref)}` : "";
      return `Deleted ${refType}${refName} in ${repo}`;
    }

    case "ReleaseEvent": {
      const action = capitalize(payload.action ?? "published");
      const tag = payload.release?.tag_name
        ? ` ${c.yellow(payload.release.tag_name)}`
        : "";
      return `${action} release${tag} in ${repo}`;
    }

    case "PublicEvent":
      return `Made ${repo} public`;

    case "MemberEvent": {
      const action = capitalize(payload.action ?? "updated");
      const member = payload.member?.login ? ` ${payload.member.login}` : "";
      return `${action} collaborator${member} in ${repo}`;
    }

    case "CommitCommentEvent":
      return `Commented on a commit in ${repo}`;

    case "GollumEvent": {
      const count = Array.isArray(payload.pages) ? payload.pages.length : 0;
      if (count > 0) {
        return `Updated ${count} wiki page${count === 1 ? "" : "s"} in ${repo}`;
      }
      return `Updated wiki in ${repo}`;
    }

    default:
      return `Performed ${shortEventName(event.type)} on ${repo}`;
  }
}

export function formatHeader(username, source) {
  const sourceLabel =
    source === "cache"
      ? "cache"
      : source === "revalidated"
        ? "cache · 304"
        : "live";
  return `${c.bold(`Recent activity for ${username}`)} ${c.dim(`[${sourceLabel}]`)}`;
}

export function formatActivityLines(events) {
  return events.map((event) => {
    const message = formatEventMessage(event);
    const relTime = formatRelativeTime(event.created_at);
    const timeSuffix = relTime ? ` ${c.dim(`(${relTime})`)}` : "";
    return `- ${message}${timeSuffix}`;
  });
}

export function formatProfile(profile, repos = []) {
  const lines = [];
  const title = profile.name
    ? `${c.bold(profile.name)} ${c.dim(`(@${profile.login})`)}`
    : c.bold(`@${profile.login}`);
  lines.push(title);

  if (profile.bio) {
    const bio = String(profile.bio).replace(/\s+/g, " ").trim();
    lines.push(c.dim(bio));
  }

  lines.push(
    `Repos: ${c.cyan(profile.public_repos ?? 0)} | Followers: ${c.cyan(profile.followers ?? 0)} | Following: ${c.cyan(profile.following ?? 0)}`,
  );

  const meta = [];
  if (profile.company) meta.push(profile.company);
  if (profile.location) meta.push(profile.location);
  if (meta.length > 0) {
    lines.push(c.dim(meta.join(" · ")));
  }

  if (profile.html_url) {
    lines.push(c.dim(profile.html_url));
  }

  if (Array.isArray(repos) && repos.length > 0) {
    lines.push("");
    lines.push(c.bold("Recently updated repos:"));
    for (const repo of repos) {
      const details = [];
      if (repo.language) details.push(repo.language);
      if (typeof repo.stargazers_count === "number") {
        details.push(`${repo.stargazers_count} stars`);
      }
      const suffix =
        details.length > 0 ? ` ${c.dim(`(${details.join(", ")})`)}` : "";
      lines.push(`- ${c.magenta(repo.name)}${suffix}`);
    }
  }

  return lines.join("\n");
}

export function formatSummary(
  events,
  { totalFetched, totalMatched, typeFilter },
) {
  const counts = new Map();
  for (const event of events) {
    const name = shortEventName(event.type);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }

  const breakdown = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => `${name}: ${count}`)
    .join(", ");

  const countText =
    typeFilter || events.length !== totalFetched
      ? `Showing ${events.length} of ${totalMatched} matching event(s) (${totalFetched} fetched)`
      : `Showing ${events.length} event(s)`;

  return breakdown
    ? `${c.dim(countText)}\n${c.dim(`Breakdown: ${breakdown}`)}`
    : c.dim(countText);
}

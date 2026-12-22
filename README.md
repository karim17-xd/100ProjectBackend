# GitHub User Activity CLI

A lightweight command-line interface (CLI) built with Node.js (ES Modules) and zero external dependencies to fetch and display a GitHub user's recent public activity in the terminal.

Built as a solution to the [roadmap.sh GitHub User Activity](https://roadmap.sh/projects/github-user-activity) project.

## Features

- Fetch recent public activity from the GitHub Events API using Node.js built-in `fetch`.
- Translate GitHub events into readable descriptions with relative timestamps (`m ago`, `h ago`, `d ago`).
- Filter activity by event type (`--type` / `-t`) with case-insensitive matching and shorthand aliases (`pr`, `star`, `comment`).
- Limit the number of displayed events (`--limit` / `-l`).
- Display basic user profile details and the 3 most recently updated repositories concurrently (`--profile` / `-p`) using `Promise.all`.
- Cache API responses locally in the OS temp directory with a 5-minute TTL and conditional `ETag` (`If-None-Match` / `304 Not Modified`) revalidation.
- Bypass the local cache on demand (`--no-cache`).
- Support inline `=` option syntax (e.g., `--type=push`, `--limit=5`).
- Format output with ANSI colors in interactive terminals, automatically respecting `NO_COLOR` and non-TTY output.
- Handle invalid arguments, missing users (`404`), API rate limits (`403`/`429`) with reset time estimates, request timeouts (10s), network failures, empty activity lists, and corrupted cache files gracefully.

## Requirements

- Node.js 18 or later (required for built-in `fetch` and `AbortSignal.timeout`).

## Project Structure

```text
GitHubUserActivity/
├── index.js          # CLI entry point, cache orchestration, and output wiring
├── package.json      # ES Modules config and bin mapping (github-activity)
└── src/
    ├── args.js       # Argument/flag parsing, validation, and usage text
    ├── cache.js      # Local JSON file caching (TTL + ETag + atomic writes)
    ├── formatter.js  # Event filtering, message translation, colors, and summaries
    └── github.js     # GitHub API client with headers, timeout, and error handling
```

## Installation

1. Clone the repository and move into the project directory:

```bash
git clone [https://github.com/karim17-xd/GitHubUserActivity.git](https://github.com/karim17-xd/GitHubUserActivity.git)
cd GitHubUserActivity
```

2. On Linux/macOS, make the entry script executable:

```bash
chmod +x index.js
```

3. Link the CLI globally:

```bash
npm link
```

If `npm link` fails with an `EACCES` permission error on Linux, configure a user-writable npm global prefix (or run `sudo npm link`).

## Usage

```bash
github-activity <username> [options]
```

### Options

| Option                 | Description                                                                                         |
| :--------------------- | :-------------------------------------------------------------------------------------------------- |
| `-t, --type <event>`   | Filter activity by event type (e.g., `push`, `issues`, `watch`, `create`, `pr`, `star`, `comment`). |
| `-l, --limit <number>` | Limit the number of displayed events (positive integer).                                            |
| `-p, --profile`        | Show basic GitHub profile info and recently updated repositories.                                   |
| `--no-cache`           | Bypass local cache and fetch fresh data from GitHub.                                                |
| `-h, --help`           | Show the help message and exit.                                                                     |

### Examples

```bash
# Fetch recent activity
github-activity karim17-xd

# Filter by event type and limit results
github-activity karim17-xd -t push -l 5
github-activity karim17-xd --type=watch --limit=3

# Show profile info and recently updated repos alongside activity
github-activity karim17-xd --profile

# Force a fresh API request
github-activity karim17-xd --no-cache

# Disable ANSI colors
NO_COLOR=1 github-activity karim17-xd
```

### Sample Output

```text
Recent activity for karim17-xd [cache]
- Pushed changes to karim17-xd/TaskTrackerwithJava (main) (16h ago)
- Pushed changes to karim17-xd/z2z-website (main) (8d ago)
- Pushed changes to karim17-xd/z2z-website (main) (8d ago)

Showing 3 of 3 matching event(s) (5 fetched)
Breakdown: Push: 3
```

## Supported Event Types

The formatter translates the following GitHub events and falls back to a readable generic message for any other event type:

`PushEvent`, `IssuesEvent`, `IssueCommentEvent`, `PullRequestEvent`, `PullRequestReviewEvent`, `PullRequestReviewCommentEvent`, `WatchEvent`, `ForkEvent`, `CreateEvent`, `DeleteEvent`, `ReleaseEvent`, `PublicEvent`, `MemberEvent`, `CommitCommentEvent`, and `GollumEvent`.

## Caching Behavior

- Cached entries are stored as SHA-256 hashed JSON files inside `<os-temp-dir>/github-activity-cli-cache`.
- Fresh entries (`[cache]`) are served locally for 5 minutes without calling the GitHub API.
- Expired entries send their saved `ETag` in an `If-None-Match` header; if GitHub responds with `304 Not Modified` (`[cache · 304]`), cached data is reused without consuming rate limit quota.
- Corrupted cache files are safely ignored and refreshed automatically.

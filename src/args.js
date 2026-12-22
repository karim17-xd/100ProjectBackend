export const usageText = `
Usage:
  github-activity <username> [options]

Options:
  -t, --type <event>     Filter activity by event type (e.g. push, issues, watch, create)
  -l, --limit <number>   Limit the number of displayed events
  -p, --profile          Show basic GitHub profile info and recent repos
      --no-cache         Bypass local cache and fetch fresh data
  -h, --help             Show this help message

Examples:
  github-activity kemoz
  github-activity kemoz --type push --limit 5
  github-activity kemoz --profile --no-cache
`;

export function parseArgs(args) {
  let userName = null;
  let type = null;
  let limit = null;
  let profile = false;
  let noCache = false;
  let help = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const eqIndex = arg.startsWith("-") ? arg.indexOf("=") : -1;
    const hasEquals = eqIndex !== -1;
    const flag = hasEquals ? arg.slice(0, eqIndex) : arg;
    const inlineValue = hasEquals ? arg.slice(eqIndex + 1) : undefined;

    switch (flag) {
      case "-t":
      case "--type": {
        const value = hasEquals ? inlineValue : args[++i];
        if (
          value === undefined ||
          value.trim() === "" ||
          value.startsWith("-")
        ) {
          throw new Error(`Missing value for ${flag}.`);
        }
        type = value.trim().toLowerCase();
        break;
      }

      case "-l":
      case "--limit": {
        const value = hasEquals ? inlineValue : args[++i];
        if (
          value === undefined ||
          value.trim() === "" ||
          (!hasEquals && value.startsWith("-") && !/^-\d/.test(value))
        ) {
          throw new Error(`Missing value for ${flag}.`);
        }
        const parsedLimit = Number(value.trim());
        if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
          throw new Error(
            `Invalid value for ${flag}: "${value}". Expected a positive integer.`,
          );
        }
        limit = parsedLimit;
        break;
      }

      case "-p":
      case "--profile":
        if (hasEquals) {
          throw new Error(`Option ${flag} does not accept a value.`);
        }
        profile = true;
        break;

      case "--no-cache":
        if (hasEquals) {
          throw new Error(`Option ${flag} does not accept a value.`);
        }
        noCache = true;
        break;

      case "-h":
      case "--help":
        if (hasEquals) {
          throw new Error(`Option ${flag} does not accept a value.`);
        }
        help = true;
        return { userName, type, limit, profile, noCache, help };

      default:
        if (flag.startsWith("-")) {
          throw new Error(`Unknown option: ${flag}`);
        }
        if (!arg.trim()) {
          throw new Error("GitHub username cannot be empty.");
        }
        if (!userName) {
          userName = arg.trim();
        } else {
          throw new Error(
            `Unexpected argument: ${arg}. Only one GitHub username is allowed.`,
          );
        }
    }
  }

  if (!userName) {
    throw new Error("Missing GitHub username.");
  }

  return { userName, type, limit, profile, noCache, help };
}

import { createHash } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_DIR = path.join(os.tmpdir(), "github-activity-cli-cache");

function getCacheFilePath(key) {
  const hash = createHash("sha256")
    .update(String(key).toLowerCase())
    .digest("hex");
  return path.join(CACHE_DIR, `${hash}.json`);
}

export async function readCache(key) {
  const filePath = getCacheFilePath(key);

  let raw;
  try {
    raw = await readFile(filePath, "utf8");
  } catch {
    return null;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    typeof parsed.fetchedAt !== "number" ||
    !Number.isFinite(parsed.fetchedAt) ||
    !("data" in parsed)
  ) {
    return null;
  }

  const ageMs = Date.now() - parsed.fetchedAt;
  const isFresh = ageMs >= 0 && ageMs < CACHE_TTL_MS;

  return {
    fetchedAt: parsed.fetchedAt,
    etag: typeof parsed.etag === "string" ? parsed.etag : null,
    data: parsed.data,
    isFresh,
  };
}

export async function writeCache(key, data, etag = null) {
  const filePath = getCacheFilePath(key);
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;

  try {
    await mkdir(CACHE_DIR, { recursive: true });
    const payload = JSON.stringify({
      fetchedAt: Date.now(),
      etag: typeof etag === "string" ? etag : null,
      data,
    });
    await writeFile(tempPath, payload, "utf8");
    await rename(tempPath, filePath);
    return true;
  } catch {
    await unlink(tempPath).catch(() => {});
    return false;
  }
}

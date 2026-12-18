import { writeFileSync } from "node:fs";

const body = process.env.BODY ?? "";
let data;
try {
  data = JSON.parse(body);
} catch {
  console.error("The queue was not valid JSON.");
  process.exit(1);
}

if (!data || !Array.isArray(data.releases) || data.releases.length > 20) {
  console.error("The queue needs a releases list.");
  process.exit(1);
}

for (const release of data.releases) {
  if (!release || typeof release !== "object") process.exit(1);
  if (typeof release.id !== "string" || !release.id.trim() || release.id.length > 80) process.exit(1);
  if (typeof release.title !== "string" || !release.title.trim() || release.title.length > 120) process.exit(1);
  if (!Number.isFinite(Date.parse(release.releaseAt))) process.exit(1);
  if (typeof release.timezone !== "string" || release.timezone.length > 80) process.exit(1);
  if (typeof release.localDate !== "string" || typeof release.localTime !== "string") process.exit(1);
  if (!["queued", "cancelled", "removed"].includes(release.status)) process.exit(1);
  if (!Number.isInteger(release.queueOrder)) process.exit(1);
  if (!Array.isArray(release.streamingLinks) || release.streamingLinks.length > 12) process.exit(1);
  for (const link of release.streamingLinks) {
    if (typeof link?.label !== "string" || typeof link?.url !== "string") process.exit(1);
    if (!link.url.startsWith("https://") || link.url.length > 500 || link.label.length > 80) process.exit(1);
  }
}

writeFileSync("queue.json", `${JSON.stringify({ releases: data.releases }, null, 2)}\n`);

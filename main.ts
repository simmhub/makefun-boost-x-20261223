// Boost make.fun's newest posts on X — offline entry verifier.
// Node 22 standard library only. No network access.
// Run: node main.ts   (Node 22 strips erasable TypeScript types)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

type Post = {
  poolPost: string;
  quotePost: string;
  liked: boolean;
  text: string;
};
type Manifest = {
  bounty: string;
  makeFunAccount: string;
  xAccount: string;
  playCode: string;
  posts: Post[];
};

const here: string = dirname(fileURLToPath(import.meta.url));
const manifest: Manifest = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8")) as Manifest;
const errors: string[] = [];
const check = (ok: boolean, label: string): void => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  if (!ok) errors.push(label);
};
const statusId = (url: string): string => url.match(/\/status\/(\d+)$/)?.[1] ?? "";

check(manifest.bounty === "https://make.fun/bounty/boost-x-daily-20261223-2000", "bounty URL");
check(manifest.makeFunAccount === "@salman-aussie", "make.fun account");
check(manifest.xAccount === "@salmaan1920", "X account");
check(/^makefun-[a-z]+-[a-z]+-[a-z]+$/.test(manifest.playCode), "play code format");
check(manifest.posts.length === 4, "exactly 4 posts");
check(new Set(manifest.posts.map((p) => statusId(p.poolPost))).size === 4, "4 different pool posts");
check(new Set(manifest.posts.map((p) => statusId(p.quotePost))).size === 4, "4 different quote posts");
check(new Set(manifest.posts.map((p) => p.text)).size === 4, "4 unique texts");
for (const [i, p] of manifest.posts.entries()) {
  check(p.poolPost.startsWith("https://x.com/makefunai/status/"), `post ${i + 1} quotes @makefunai`);
  check(p.quotePost.startsWith("https://x.com/salmaan1920/status/"), `post ${i + 1} is by @salmaan1920`);
  check(p.liked === true, `post ${i + 1} pool post liked`);
  check(p.text.includes("@makefunai"), `post ${i + 1} mentions @makefunai`);
  check(p.text.includes("make.fun"), `post ${i + 1} mentions make.fun`);
  check(p.text.includes(manifest.playCode), `post ${i + 1} carries the play code`);
}
console.log(errors.length === 0 ? "\nAll checks passed." : `\n${errors.length} check(s) failed.`);
process.exitCode = errors.length === 0 ? 0 : 1;

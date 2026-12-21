import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const sources = [
  ["SPEAKEASY_MONTH_JS", "curriculum-month-01.js"],
  ["SPEAKEASY_FEATURES_JS", "features.js"],
  ["SPEAKEASY_PRACTICE_JS", "practice.js"],
  ["SPEAKEASY_CURRICULUM_JS", "curriculum.js"],
  ["SPEAKEASY_GAMES_JS", "games.js"],
  ["SPEAKEASY_INDEX_HTML", "index.html"]
];

let worker = readFileSync("worker.js", "utf8");
const buildId = execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();

for (const [constantName, sourcePath] of sources) {
  const pattern = new RegExp("^const " + constantName + " = .*;$", "m");
  if (!pattern.test(worker)) throw new Error(`Missing or malformed embedded Worker constant: ${constantName}`);
  let source = readFileSync(sourcePath, "utf8");
  if (sourcePath === "index.html") source = source.replaceAll("__SPEAKEASY_BUILD_VERSION__", buildId);
  worker = worker.replace(pattern, "const " + constantName + " = " + JSON.stringify(source) + ";");
}

const buildVersionPattern = /^const BUILD_VERSION = "[^"]*";$/m;
if (!buildVersionPattern.test(worker)) throw new Error("Could not locate BUILD_VERSION in worker.js");
worker = worker.replace(buildVersionPattern, `const BUILD_VERSION = "${buildId}";`);

writeFileSync("worker.js", worker, "utf8");
console.log(`Prepared SpeakEasy Worker ${buildId}; embedded ${sources.length} shared app files.`);

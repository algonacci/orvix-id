import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Browsers block whatever this policy leaves out, while dev and preview keep working without it.
const headers = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../public/_headers"), "utf8");
const policy = /^\s*Content-Security-Policy: (.+)/m.exec(headers)?.[1];

export const cspAllows = (directive, url) =>
  !policy || policy.split("; ").some((part) => part.startsWith(`${directive} `) && part.split(" ").includes(new URL(url).origin));

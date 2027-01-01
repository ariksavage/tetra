/**
 * Lists the files whose docblock says they were modified earlier than they were.
 *
 * Run it in a project: node docblock-dates.mjs. A file with uncommitted changes should have today's date,
 * and any other file the date of its last commit or later. Files with no @modified line are left alone.
 * It reports and never fails.
 *
 * @author   Arik Savage
 * @since    2026-12-30
 * @modified 2026-12-30 by Arik Savage
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const modifiedLine = /^\s*(?:\/\*)?\*\s*@modified\b[ \t]*(.*)$/m;
const wellFormed = /^(\d{4}-\d{2}-\d{2}) by \S/;

/** Runs git, and returns what it lists. Names are separated by a null character, so any name is safe. */
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 }).split("\0").filter(Boolean);

/** Today where the user is, as 2026-12-30. */
const today = () => new Date().toLocaleDateString("sv");

/** The date each file was last committed. Newest commits come first, so the first date found is kept. */
const commitDates = () => {
  const dates = new Map();
  let date;
  for (const entry of git("log", "-z", "--relative", "--format=date:%as", "--name-only")) {
    const name = entry.replace(/^\n/, "");
    if (name.startsWith("date:")) {
      date = name.slice(5, 15);
    } else if (!dates.has(name)) {
      dates.set(name, date);
    }
  }
  return dates;
};

const committed = commitDates();
const untracked = git("ls-files", "-z", "--others", "--exclude-standard");
const changed = new Set([...git("diff", "-z", "--relative", "--name-only", "HEAD"), ...untracked]);
const files = [...new Set([...git("ls-files", "-z"), ...untracked])].filter((file) => !file.endsWith(".md") && existsSync(file));

let count = 0;
for (const file of files) {
  let written;
  try {
    written = readFileSync(file, "utf8").match(modifiedLine)?.[1].trim();
  } catch {
    continue; // A submodule is listed as a file, but is a folder.
  }
  if (written === undefined) {
    continue;
  }
  const date = written.match(wellFormed)?.[1];
  const expected = changed.has(file) ? today() : committed.get(file);
  if (!date) {
    console.log(`${file}: write "@modified ${expected} by" and a name, not "${written}"`);
    count++;
  } else if (date < expected) {
    console.log(`${file}: says ${date}, but it was changed on ${expected}`);
    count++;
  }
}
console.log(count ? `\n${count} to update.` : "Every @modified date is up to date.");

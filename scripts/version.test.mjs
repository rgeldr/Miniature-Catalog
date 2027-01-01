import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  currentPrefix,
  isValidProjectVersion,
  nextBumpVersion,
  normalizeProjectVersion,
  rejectInvalidVersion,
  replaceOnce,
  replaceVersionNear,
  versionMonthPrefix,
} from "./version.mjs";

assert.equal(isValidProjectVersion("27.1.1"), true);
assert.equal(isValidProjectVersion("26.12.3"), true);
assert.equal(isValidProjectVersion("26.10.1"), true);
assert.equal(isValidProjectVersion("27.01.1"), false);
assert.equal(isValidProjectVersion("26.01.1"), false);
assert.equal(isValidProjectVersion("27.0.1"), false);
assert.equal(isValidProjectVersion("27.13.1"), false);
assert.equal(isValidProjectVersion("27.1.0"), false);
assert.equal(isValidProjectVersion("27.1.01"), false);

assert.equal(versionMonthPrefix("27.1.1"), "27.1");
assert.equal(versionMonthPrefix("27.1.5"), "27.1");
assert.equal(versionMonthPrefix("26.12.1"), "26.12");
assert.equal(versionMonthPrefix("26.10.1"), "26.10");
assert.equal(versionMonthPrefix("27.01.1"), null);

assert.equal(normalizeProjectVersion("27.01.1"), "27.1.1");
assert.equal(normalizeProjectVersion("26.01.1"), "26.1.1");
assert.equal(normalizeProjectVersion("27.1.1"), "27.1.1");
assert.equal(normalizeProjectVersion("26.12.4"), "26.12.4");
assert.throws(() => normalizeProjectVersion("27.13.1"), /YY\.M\.N/);

assert.throws(() => rejectInvalidVersion("27.01.1"), /zero-padded month/i);
assert.throws(() => rejectInvalidVersion("27.01.1"), /27\.1\.1/);
assert.throws(() => rejectInvalidVersion("26.01.1"), /26\.1\.1/);
assert.throws(() => rejectInvalidVersion("27.13.1"), /YY\.M\.N/);
assert.equal(rejectInvalidVersion("27.1.1"), "27.1.1");
assert.equal(rejectInvalidVersion("26.12.1"), "26.12.1");

const jan2027 = new Date(2027, 0, 15);
assert.equal(currentPrefix(jan2027), "27.1");
const oct2026 = new Date(2026, 9, 1);
assert.equal(currentPrefix(oct2026), "26.10");
const dec2026 = new Date(2026, 11, 1);
assert.equal(currentPrefix(dec2026), "26.12");

assert.equal(nextBumpVersion("27.1.1", "27.1"), "27.1.2");
assert.equal(nextBumpVersion("26.12.4", "26.12"), "26.12.5");
assert.equal(nextBumpVersion("26.10.2", "26.10"), "26.10.3");
assert.equal(nextBumpVersion("26.12.1", "27.1"), "27.1.1");
assert.equal(nextBumpVersion("27.1.3", "27.10"), "27.10.1");
assert.throws(() => nextBumpVersion("27.01.1", "27.1"), /YY\.M\.N/);
assert.equal(nextBumpVersion(normalizeProjectVersion("27.01.1"), "27.1"), "27.1.2");
assert.equal(nextBumpVersion(normalizeProjectVersion("26.12.4"), "26.12"), "26.12.5");
assert.equal(nextBumpVersion(normalizeProjectVersion("26.12.1"), "27.1"), "27.1.1");

const usageCli = spawnSync(process.execPath, ["scripts/version.mjs"], { encoding: "utf8" });
assert.notEqual(usageCli.status, 0);
assert.match(usageCli.stderr, /check\|bump/);

const lf = `{
  "name": "3d-file-library",
  "version": "26.10.2",
  "other": { "version": "9.9.9" }
}`;

const crlf = lf.replace(/\n/g, "\r\n");

const nextLf = replaceOnce(
  lf,
  `"name": "3d-file-library",\n  "version": "26.10.2"`,
  `"name": "3d-file-library",\n  "version": "26.10.3"`,
);
assert.match(nextLf, /"version": "26.10.3"/);
assert.match(nextLf, /"other": { "version": "9.9.9" }/);

const nextCrlf = replaceOnce(
  crlf,
  `"name": "3d-file-library",\n  "version": "26.10.2"`,
  `"name": "3d-file-library",\n  "version": "26.10.3"`,
);
assert.ok(nextCrlf.includes("\r\n"));
assert.match(nextCrlf, /"version": "26.10.3"/);

let threw = false;
try {
  replaceOnce(lf, `"name": "3d-file-library",\n  "version": "26.10.9"`, `"version": "26.10.3"`);
} catch {
  threw = true;
}
assert.equal(threw, true);

const withPrivate = `{
  "name": "3d-file-library",
  "private": true,
  "version": "26.10.4",
  "dependencies": { "left-pad": "26.10.4" }
}`;
const bumpedPrivate = replaceVersionNear(withPrivate, `"name": "3d-file-library"`, "26.10.4", "26.10.5");
assert.match(bumpedPrivate, /"private": true/);
assert.match(bumpedPrivate, /"version": "26.10.5"/);
assert.match(bumpedPrivate, /"left-pad": "26.10.4"/);

const unpadded = `{
  "name": "miniature-catalog",
  "version": "27.1.1",
  "other": { "version": "9.9.9" }
}`;
const nextUnpadded = replaceOnce(
  unpadded,
  `"name": "miniature-catalog",\n  "version": "27.1.1"`,
  `"name": "miniature-catalog",\n  "version": "27.1.2"`,
);
assert.match(nextUnpadded, /"version": "27.1.2"/);
assert.match(nextUnpadded, /"other": { "version": "9.9.9" }/);
const bumpedUnpadded = replaceVersionNear(unpadded, `"name": "miniature-catalog"`, "27.1.1", "27.1.2");
assert.match(bumpedUnpadded, /"version": "27.1.2"/);

console.log("version.test.mjs ok");

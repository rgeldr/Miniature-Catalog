import assert from "node:assert/strict";
import {
  currentPrefix,
  isValidProjectVersion,
  nextBumpVersion,
  rejectInvalidVersion,
  replaceOnce,
  replaceVersionNear,
  versionMonthPrefix,
} from "./version.mjs";

assert.equal(isValidProjectVersion("27.1.1"), true);
assert.equal(isValidProjectVersion("26.12.3"), true);
assert.equal(isValidProjectVersion("27.01.1"), false);
assert.equal(isValidProjectVersion("26.10.1"), true);

assert.equal(versionMonthPrefix("27.1.5"), "27.1");
assert.equal(versionMonthPrefix("26.12.1"), "26.12");

assert.throws(() => rejectInvalidVersion("27.01.1"), /zero-padded month/i);
assert.equal(rejectInvalidVersion("27.1.1"), "27.1.1");

const jan2027 = new Date(2027, 0, 15);
assert.equal(currentPrefix(jan2027), "27.1");
const dec2026 = new Date(2026, 11, 1);
assert.equal(currentPrefix(dec2026), "26.12");

assert.equal(nextBumpVersion("27.1.1", "27.1"), "27.1.2");
assert.equal(nextBumpVersion("26.12.4", "26.12"), "26.12.5");
assert.equal(nextBumpVersion("26.12.1", "27.1"), "27.1.1");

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

console.log("version.test.mjs ok");

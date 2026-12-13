import test from "node:test";
import assert from "node:assert/strict";
import { decideStatus } from "./checks.mjs";

const validChecks = {
  lengthOk: true,
  missingNumbers: [],
  missingNames: [],
  sourceOk: true,
};

test("passes summaries that meet all checks and are verified", () => {
  assert.equal(decideStatus(validChecks, { supported: true }), "PASS");
});

test("rejects summaries with unsupported claims", () => {
  assert.equal(decideStatus(validChecks, { supported: false }), "REJECTED");
});

test("sends summaries with several unmatched names to human review", () => {
  assert.equal(
    decideStatus(
      { ...validChecks, missingNames: ["Alpha", "Bravo", "Charlie", "Delta"] },
      { supported: true }
    ),
    "NEEDS_REVIEW"
  );
});

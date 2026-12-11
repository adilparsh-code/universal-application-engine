import test from "node:test";
import assert from "node:assert/strict";
import { createServiceHealth } from "../dist/index.js";

test("creates a versioned service health response", () => {
  assert.deepEqual(createServiceHealth("uae-api"), {
    status: "ok",
    service: "uae-api",
    contractVersion: 1
  });
});

test("rejects an empty service name", () => {
  assert.throws(() => createServiceHealth("  "), /non-empty/);
});

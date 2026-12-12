import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("worker entrypoint is an intentionally idle, signal-aware process", async () => {
  const source = await readFile(new URL("../src/worker.ts", import.meta.url), "utf8");
  assert.match(source, /SIGINT/);
  assert.match(source, /SIGTERM/);
  assert.match(source, /no queue configured yet/);
  assert.doesNotMatch(source, /process\.env\.TENANT_ID/);
});

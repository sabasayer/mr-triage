import { test } from "node:test";
import assert from "node:assert/strict";
import { createLimiter } from "../limit.mjs";

test("limiter never runs more than max tasks at once and runs them all", async () => {
  const limit = createLimiter(3);
  let active = 0;
  let peak = 0;
  const task = async () => {
    active++;
    peak = Math.max(peak, active);
    await new Promise((r) => setTimeout(r, 5));
    active--;
    return 1;
  };
  const results = await Promise.all(Array.from({ length: 20 }, () => limit(task)));
  assert.equal(results.length, 20);
  assert.equal(peak, 3);
});

test("limiter frees the slot when a task throws", async () => {
  const limit = createLimiter(1);
  await assert.rejects(limit(async () => { throw new Error("boom"); }), /boom/);
  assert.equal(await limit(async () => "ok"), "ok");
});

import test from "node:test";
import assert from "node:assert/strict";
import { trackingSteps, nextStatuses } from "./orderTracking.js";

test("tracking marks completed, current and future stages", () => {
  assert.deepEqual(trackingSteps("shipped").map((step) => step.state), ["done", "done", "current", "upcoming"]);
  assert.deepEqual(trackingSteps("delivered").map((step) => step.state), ["done", "done", "done", "current"]);
});

test("cancelled and unknown orders do not show invented progress", () => {
  assert.deepEqual(trackingSteps("cancelled"), []);
  assert.deepEqual(trackingSteps("unknown"), []);
  assert.deepEqual(nextStatuses("pending"), ["processing", "cancelled"]);
  assert.deepEqual(nextStatuses("delivered"), []);
});

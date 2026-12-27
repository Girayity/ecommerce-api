import test from "node:test";
import assert from "node:assert/strict";
import { readDemoProfile, saveDemoProfile, clearDemoProfile } from "./demoProfile.js";

function storage() {
  const data = new Map();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) };
}

test("demo profile remembers a trimmed name and can be cleared", () => {
  const local = storage();
  assert.equal(saveDemoProfile("  Giray  ", local), "Giray");
  assert.equal(readDemoProfile(local), "Giray");
  clearDemoProfile(local);
  assert.equal(readDemoProfile(local), "");
});

test("empty names and unavailable storage are handled", () => {
  const local = storage();
  assert.equal(saveDemoProfile("   ", local), "");
  assert.equal(readDemoProfile(local), "");
  const unavailable = { getItem() { throw new Error(); }, setItem() { throw new Error(); }, removeItem() { throw new Error(); } };
  assert.equal(readDemoProfile(unavailable), "");
  assert.equal(saveDemoProfile("Giray", unavailable), "Giray");
  assert.doesNotThrow(() => clearDemoProfile(unavailable));
});

import assert from "node:assert/strict";
import test from "node:test";

test("Chrome worker navigates valid input and fails closed on invalid input", async () => {
  let inputHandler;
  const updates = [];
  const created = [];

  globalThis.chrome = {
    omnibox: {
      setDefaultSuggestion() {},
      onInputEntered: { addListener(handler) { inputHandler = handler; } },
    },
    storage: { local: { async get() { return { enabled: true }; } } },
    tabs: {
      async update(update) { updates.push(update); },
      async create(create) { created.push(create); },
    },
    runtime: {
      getURL(path) { return `chrome-extension://test/${path}`; },
      async openOptionsPage() {},
    },
  };

  await import("../chrome/service-worker.js");
  assert.equal(typeof inputHandler, "function");

  await inputHandler("example.com/a?q=1#x", "currentTab");
  assert.deepEqual(updates.shift(), { url: "https://example.com/a?q=1#x" });

  await inputHandler("http://example.com", "currentTab");
  assert.match(updates.shift().url, /^chrome-extension:\/\/test\/error\.html\?code=/u);

  await inputHandler("example.com", "newBackgroundTab");
  assert.deepEqual(created.shift(), { url: "https://example.com", active: false });

  delete globalThis.chrome;
});

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Chrome packages the exact reference resolver", async () => {
  const core = await readFile(new URL("../core/resolver.js", import.meta.url), "utf8");
  const packaged = await readFile(new URL("../chrome/generated/resolver.js", import.meta.url), "utf8");
  assert.equal(packaged, core);
});

test("Manifest V3 declares the s omnibox keyword and no host access", async () => {
  const manifest = JSON.parse(await readFile(new URL("../chrome/manifest.json", import.meta.url), "utf8"));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.omnibox.keyword, "s");
  assert.equal("host_permissions" in manifest, false);
  assert.deepEqual(manifest.permissions, ["storage"]);
});

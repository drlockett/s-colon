import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { resolveS, SResolutionError, tryResolveS } from "../core/resolver.js";

const cases = JSON.parse(await readFile(new URL("./cases.json", import.meta.url), "utf8"));

for (const fixture of cases) {
  test(`${fixture.valid ? "accept" : "reject"}: ${JSON.stringify(fixture.input)}`, () => {
    if (fixture.valid) {
      assert.equal(resolveS(fixture.input), fixture.expected);
      assert.deepEqual(tryResolveS(fixture.input), { valid: true, url: fixture.expected, error: null });
    } else {
      assert.throws(
        () => resolveS(fixture.input),
        (error) => error instanceof SResolutionError && (!fixture.error || error.code === fixture.error),
      );
      assert.equal(tryResolveS(fixture.input).valid, false);
    }
  });
}

test("rejects non-string input", () => {
  assert.throws(() => resolveS(null), (error) => error.code === "TYPE");
});

import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const cli = fileURLToPath(new URL("../cli/s.js", import.meta.url));

test("CLI resolves a bare destination", async () => {
  const { stdout, stderr } = await execFileAsync(process.execPath, [cli, "--resolve", "example.com/a?q=1#x"]);
  assert.equal(stdout, "https://example.com/a?q=1#x\n");
  assert.equal(stderr, "");
});

test("CLI fails closed for alternate-scheme injection", async () => {
  await assert.rejects(
    execFileAsync(process.execPath, [cli, "--resolve", "s:http://example.com"]),
    (error) => error.code === 1 && /Nested or alternate schemes/u.test(error.stderr),
  );
});

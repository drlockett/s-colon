import { copyFile, mkdir } from "node:fs/promises";

await mkdir(new URL("../chrome/generated/", import.meta.url), { recursive: true });
await copyFile(
  new URL("../core/resolver.js", import.meta.url),
  new URL("../chrome/generated/resolver.js", import.meta.url),
);
console.log("Copied the reference resolver into the unpacked Chrome extension.");

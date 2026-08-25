#!/usr/bin/env node

import { spawn } from "node:child_process";
import process from "node:process";
import { resolveS, SResolutionError } from "../core/resolver.js";

const usage = `Usage:
  s DESTINATION          Resolve and open DESTINATION securely
  s --resolve URI        Print the resolved HTTPS URL
  s --open URI           Resolve and open an s: URI

Examples:
  s nrun.io
  s 's:nrun.io/path'
  s --resolve 's:example.com?a=1#result'`;

function normalizedInput(value) {
  return value.startsWith("s:") ? value : `s:${value}`;
}

function openUrl(url) {
  const [command, args] = process.platform === "darwin"
    ? ["open", [url]]
    : process.platform === "win32"
      ? ["explorer.exe", [url]]
      : ["xdg-open", [url]];

  const child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
  child.on("error", (error) => {
    console.error(`s: could not open the default browser: ${error.message}`);
    process.exitCode = 1;
  });
  child.unref();
}

function main(args) {
  if (args.includes("--help") || args.includes("-h")) {
    console.log(usage);
    return;
  }
  if (args.includes("--version") || args.includes("-v")) {
    console.log("s 1.0.0");
    return;
  }

  let resolveOnly = false;
  let value;
  if (args[0] === "--resolve") {
    resolveOnly = true;
    value = args[1];
  } else if (args[0] === "--open") {
    value = args[1];
  } else {
    value = args[0];
  }

  if (!value || args.length > (args[0]?.startsWith("--") ? 2 : 1)) {
    console.error(usage);
    process.exitCode = 2;
    return;
  }

  try {
    const url = resolveS(normalizedInput(value));
    if (resolveOnly) console.log(url);
    else openUrl(url);
  } catch (error) {
    if (!(error instanceof SResolutionError)) throw error;
    console.error(`s: ${error.message} (${error.code})`);
    process.exitCode = 1;
  }
}

main(process.argv.slice(2));

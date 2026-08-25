/**
 * The reference resolver for s: Secure Web Shorthand.
 *
 * Validation uses the platform WHATWG URL parser, but output is constructed
 * from the original destination so path, query, fragment, escaping, host
 * spelling, and explicit default ports are not rewritten.
 */

export class SResolutionError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "SResolutionError";
    this.code = code;
  }
}

const fail = (code, message) => {
  throw new SResolutionError(code, message);
};

function authorityOf(destination) {
  const end = destination.search(/[/?#]/u);
  return end === -1 ? destination : destination.slice(0, end);
}

function validateInput(input) {
  if (typeof input !== "string") fail("TYPE", "The s: URI must be a string.");
  if (!input.startsWith("s:")) fail("SCHEME", "Expected the exact lowercase s: prefix.");
  if (input.length === 2) fail("EMPTY", "The s: destination is empty.");
  if (/\s|[\u0000-\u001f\u007f]/u.test(input)) {
    fail("WHITESPACE", "Raw whitespace and control characters are not allowed.");
  }
  if (input.includes("\\")) fail("BACKSLASH", "Backslashes are not allowed.");
  if (/%(?![0-9a-fA-F]{2})/u.test(input)) fail("PERCENT", "Percent escapes must contain two hexadecimal digits.");
}

function validateAuthority(authority, parsed) {
  if (!authority) fail("HOST", "A host is required.");
  if (authority.startsWith("//")) fail("SLASHES", "Write s:example.com, not s://example.com.");
  if (authority.includes("@") || parsed.username || parsed.password) {
    fail("USERINFO", "Credentials and userinfo are not allowed.");
  }
  if (authority.includes("%")) fail("ENCODED_HOST", "Percent-encoding is not allowed in the authority.");
  if (!parsed.hostname) fail("HOST", "A host is required.");

  // WHATWG returns bracketed IPv6 hostnames. URL construction validates the
  // address; this branch only makes the accepted form explicit.
  if (parsed.hostname.startsWith("[") && parsed.hostname.endsWith("]")) return;

  // URL has already canonicalized Unicode labels to ASCII/Punycode. Permit
  // DNS names, IPv4, localhost, and other valid single-label intranet names.
  const hostname = parsed.hostname.endsWith(".") ? parsed.hostname.slice(0, -1) : parsed.hostname;
  if (hostname.length > 253) fail("HOST", "The host is too long.");
  for (const label of hostname.split(".")) {
    if (!label || label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/iu.test(label)) {
      fail("HOST", "The host contains an invalid label.");
    }
  }
}

export function resolveS(input) {
  validateInput(input);
  const destination = input.slice(2);
  if (destination.startsWith("/")) fail("HOST", "A host is required before the path.");
  const authority = authorityOf(destination);
  if (!authority) fail("HOST", "A host is required.");
  if (/^[a-z][a-z0-9+.-]*:\/\//iu.test(destination) || authority.endsWith(":")) {
    fail("SCHEME_INJECTION", "Nested or alternate schemes are not allowed.");
  }

  let parsed;
  try {
    parsed = new URL(`https://${destination}`);
  } catch {
    fail("URL", "The destination is not a valid HTTPS URL.");
  }

  if (parsed.protocol !== "https:") fail("SCHEME_INJECTION", "Alternate schemes are not allowed.");
  validateAuthority(authority, parsed);
  return `https://${destination}`;
}

export function tryResolveS(input) {
  try {
    return { valid: true, url: resolveS(input), error: null };
  } catch (error) {
    if (!(error instanceof SResolutionError)) throw error;
    return { valid: false, url: null, error: { code: error.code, message: error.message } };
  }
}

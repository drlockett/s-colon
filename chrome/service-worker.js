import { resolveS, SResolutionError } from "./generated/resolver.js";

chrome.omnibox.setDefaultSuggestion({
  description: "Open an <url>https://</url> destination securely",
});

chrome.omnibox.onInputEntered.addListener(async (text, disposition) => {
  const { enabled = true } = await chrome.storage.local.get({ enabled: true });
  if (!enabled) {
    await chrome.runtime.openOptionsPage();
    return;
  }

  try {
    const value = text.startsWith("s:") ? text : `s:${text}`;
    const url = resolveS(value);
    if (disposition === "newForegroundTab") {
      await chrome.tabs.create({ url, active: true });
    } else if (disposition === "newBackgroundTab") {
      await chrome.tabs.create({ url, active: false });
    } else {
      await chrome.tabs.update({ url });
    }
  } catch (error) {
    const params = new URLSearchParams({
      code: error instanceof SResolutionError ? error.code : "INTERNAL",
    });
    await chrome.tabs.update({ url: chrome.runtime.getURL(`error.html?${params}`) });
  }
});

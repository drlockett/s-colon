const enabled = document.querySelector("#enabled");
const status = document.querySelector("#status");

function render(value) {
  enabled.checked = value;
  status.textContent = value ? "Secure Shorthand is active." : "Secure Shorthand is paused.";
}

chrome.storage.local.get({ enabled: true }).then(({ enabled: value }) => render(value));
enabled.addEventListener("change", async () => {
  await chrome.storage.local.set({ enabled: enabled.checked });
  render(enabled.checked);
});

const code = new URLSearchParams(location.search).get("code") || "INVALID";
document.querySelector("#code").textContent = code;

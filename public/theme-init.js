// Apply the saved (or system) theme before the page paints. Keep in sync with src/features/theme/theme.js.
// Loaded as a file (not inline) so the Content-Security-Policy can block inline scripts.
(function () {
  var theme = null;
  try { theme = localStorage.getItem("coderise-theme"); } catch { /* storage blocked: use the system theme */ }
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-theme", theme);
  if (theme === "dark") document.querySelector('meta[name="theme-color"]').setAttribute("content", "#0f1726");
})();

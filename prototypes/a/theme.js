// The only script on the page. CSS already follows the system theme;
// JS is needed solely to override it and remember that choice.
const root = document.documentElement;
const system = matchMedia("(prefers-color-scheme: dark)");
const current = () => root.dataset.theme ?? (system.matches ? "dark" : "light");
try {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") root.dataset.theme = saved;
} catch {}

addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("#theme");
  const sync = () => {
    button.setAttribute("aria-pressed", String(current() === "dark"));
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.content = current() === "dark" ? "#0f161e" : "#f1f5f8";
    }
  };
  button.hidden = false;
  button.addEventListener("click", () => {
    root.dataset.theme = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    sync();
  });
  system.addEventListener("change", sync);
  sync();
});

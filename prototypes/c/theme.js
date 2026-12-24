/* The only script. It remembers a theme choice, which CSS alone cannot do.
   Without it the page follows the system theme and the button never appears. */
(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch {}
  if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  const isDark = () => (root.dataset.theme || (system.matches ? "dark" : "light")) === "dark";

  addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme");
    const paint = () => {
      button.setAttribute("aria-pressed", isDark());
      const desk = getComputedStyle(root).getPropertyValue("--desk").trim();
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => (m.content = desk));
    };
    button.hidden = false;
    paint();
    system.addEventListener("change", paint);
    button.addEventListener("click", () => {
      root.dataset.theme = isDark() ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch {}
      paint();
    });
  });
})();

// Optional: lets a visitor override the system colour scheme. Everything else works without it.
(() => {
  const root = document.documentElement, modes = ['auto', 'light', 'dark'];
  let mode = 'auto';
  try { mode = localStorage.getItem('theme') || 'auto'; } catch { /* storage blocked: keep auto */ }
  if (!modes.includes(mode)) mode = 'auto';
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    if (mode === 'auto') delete root.dataset.theme; else root.dataset.theme = mode;
    const isDark = mode === 'dark' || (mode === 'auto' && dark.matches);
    document.querySelector('meta[name="theme-color"]').content = isDark ? '#10143a' : '#3fa7b5';
  };
  apply();
  dark.addEventListener('change', apply);
  addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme');
    const label = () => { button.dataset.mode = mode; button.querySelector('span').textContent = `Theme: ${mode}`; };
    button.hidden = false;
    label();
    button.addEventListener('click', () => {
      mode = modes[(modes.indexOf(mode) + 1) % 3];
      try { localStorage.setItem('theme', mode); } catch { /* not remembered */ }
      apply();
      label();
    });
  });
})();

// temporary red check

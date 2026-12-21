/* Theme toggle, the terminal's `theme` command, and following the OS on "auto".
 *
 * The inline script in each page's <head> applies the theme before first
 * paint (so no flash); this deferred file only wires up the controls.
 * localStorage holds "light", "dark", or nothing for "follow the OS".
 */
(function () {
  var KEY = "theme";
  var root = document.documentElement;
  var prefersDark = matchMedia("(prefers-color-scheme: dark)");

  function readPreference() {
    try {
      var value = localStorage.getItem(KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (e) {
      return null; // storage is blocked (e.g. file://); the choice can't persist
    }
  }

  function writePreference(value) {
    try {
      if (value === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, value);
    } catch (e) {}
  }

  function resolve() {
    return readPreference() || (prefersDark.matches ? "dark" : "light");
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme; // keep in step with what the inline script set
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var next = theme === "dark" ? "light" : "dark";
    btn.textContent = next;
    btn.setAttribute("aria-label", "Switch to " + next + " theme");
  }

  // Also called by the terminal's `theme` command. "auto" clears the choice.
  window.setTheme = function (mode) {
    writePreference(mode === "auto" ? null : mode);
    apply(resolve());
  };

  apply(root.getAttribute("data-theme") || resolve());

  var btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.addEventListener("click", function () {
      window.setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  // Follow the OS only while no explicit choice is stored.
  prefersDark.addEventListener("change", function () {
    if (readPreference() === null) apply(resolve());
  });
})();

/* A fake shell on the home page: `help` lists what it knows.
 * Typed input goes through textContent, never innerHTML.
 */
(function () {
  var out = document.getElementById("terminal-output");
  var form = document.getElementById("terminal-form");
  var input = document.getElementById("terminal-input");
  var box = document.querySelector(".terminal");
  if (!out || !form || !input || !box) return;

  var PROMPT = "visitor@vladgeek:~$";
  var MAX_LINES = 150; // older lines get dropped

  var PAGES = {
    "blog": "blog.html",
    "about": "about.html",
    "home": "index.html",
    "~": "index.html",
  };

  /* Own keys only, so names like __proto__ don't match. */
  function lookup(table, name) {
    return Object.prototype.hasOwnProperty.call(table, name) ? table[name] : null;
  }

  /* Output helpers */

  function print(text, cls) {
    var line = document.createElement("div");
    line.className = "terminal-line" + (cls ? " " + cls : "");
    line.textContent = text;
    out.appendChild(line);
    while (out.children.length > MAX_LINES) out.removeChild(out.firstChild);
    out.scrollTop = out.scrollHeight;
  }

  // Only for the fixed links below, never user input.
  function printHTML(html) {
    var line = document.createElement("div");
    line.className = "terminal-line";
    line.innerHTML = html;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  }

  /* Commands */

  var COMMANDS = {
    "help": function () {
      print("Available commands:");
      print("  help               this list");
      print("  ls                 see what's here");
      print("  pwd                where am I");
      print("  cd <page>          go somewhere (blog, about, ~)");
      print("  cat contact.txt    how to reach me");
      print("  theme <mode>       light, dark, or auto");
      print("  whoami             who are you?");
      print("  echo <text>        say it back");
      print("  date               what day is it");
      print("  clear              wipe the screen");
      print("  exit               good luck with that");
    },

    "ls": function () {
      print("about/  blog/  contact.txt");
    },

    "pwd": function () {
      print("/home/vlad/www");
    },

    "cd": function (args) {
      var target = args[0] || "~";
      var url = lookup(PAGES, target.replace(/\/$/, ""));
      if (url) {
        print("going to " + target + " ...");
        location.href = url;
      } else {
        print("cd: no such page: " + target, "is-error");
      }
    },

    "cat": function (args) {
      if ((args[0] || "") === "contact.txt") {
        printHTML(
          'email:    <a href="mailto:vlad@vladgeek.com">vlad@vladgeek.com</a>'
        );
        printHTML(
          'telegram: <a href="https://t.me/vladgeek" rel="noopener noreferrer">t.me/vladgeek</a>'
        );
        printHTML(
          'github:   <a href="https://github.com/VladGeek" rel="noopener noreferrer">github.com/VladGeek</a>'
        );
        printHTML(
          'linkedin: <a href="https://www.linkedin.com/in/vlad-rybin/" rel="noopener noreferrer">linkedin.com/in/vlad-rybin</a>'
        );
      } else {
        print("cat: " + (args[0] || "") + ": no such file", "is-error");
      }
    },

    "theme": function (args) {
      var mode = (args[0] || "").toLowerCase();
      if (mode === "light" || mode === "dark" || mode === "auto") {
        window.setTheme(mode); // defined in theme.js
        print("theme set to " + mode);
      } else {
        print("usage: theme <light|dark|auto>", "is-error");
      }
    },

    "whoami": function () {
      print("visitor");
      print("(the house, however, belongs to Vlad)");
    },

    "echo": function (args, raw) {
      print(raw || "");
    },

    "date": function () {
      print(new Date().toString());
    },

    "clear": function () {
      out.textContent = "";
    },

    "exit": function () {
      print("this is the web — there is no exit. Try the nav above.");
    },

    /* a few classics people will try anyway */
    "sudo": function () {
      print("visitor is not in the sudoers file. This incident will be reported.", "is-error");
    },
    "vim": function () {
      print("better not start something we can't exit.");
    },
    "emacs": function () {
      print("a fine operating system. This box only runs a shell, though.");
    },
    "rm": function () {
      print("rm: permission denied (it's my house)", "is-error");
    },
  };

  /* Input handling */

  var history = [];
  var historyPos = 0; // points one past the last entry

  function run(text) {
    print(PROMPT + " " + text, "is-prompt");
    var trimmed = text.trim();
    if (!trimmed) return;

    history.push(trimmed);
    historyPos = history.length;

    var parts = trimmed.split(/\s+/);
    var cmd = parts[0].toLowerCase();
    var args = parts.slice(1);
    var raw = trimmed.slice(parts[0].length).trim(); // everything after the command

    var command = lookup(COMMANDS, cmd);
    if (command) {
      command(args, raw);
    } else if (lookup(PAGES, cmd)) {
      COMMANDS["cd"]([cmd]); // typing just "blog" works too
    } else {
      print("command not found: " + cmd + '  (try "help")', "is-error");
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyPos > 0) input.value = history[--historyPos];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyPos < history.length - 1) {
        input.value = history[++historyPos];
      } else {
        historyPos = history.length;
        input.value = "";
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      var prefix = input.value.toLowerCase();
      if (!prefix || prefix.indexOf(" ") !== -1) return;
      var matches = Object.keys(COMMANDS).filter(function (c) {
        return c.indexOf(prefix) === 0;
      });
      if (matches.length === 1) {
        input.value = matches[0] + " ";
      } else if (matches.length > 1) {
        print(matches.join("  "));
      }
    }
  });

  box.addEventListener("click", function () {
    if (!getSelection().toString()) input.focus();
  });

  /* Greeting */
  print("vladgeek.com — guest shell");
  print('type "help" to look around.');
})();

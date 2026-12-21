/* Renders one post: post.html?post=<slug>
 * Only slugs listed in the manifest are fetched, so the query string can't
 * point anywhere else.
 */
(function () {
  var titleEl = document.getElementById("post-title");
  var dateEl = document.getElementById("post-date");
  var bodyEl = document.getElementById("post-body");
  if (!titleEl || !dateEl || !bodyEl) return;

  function fail(message) {
    titleEl.textContent = "Post not found";
    document.title = "Post not found — vladgeek.com";
    var p = document.createElement("p");
    p.textContent = message + " ";
    var back = document.createElement("a");
    back.href = "blog.html";
    back.textContent = "Back to all posts.";
    p.appendChild(back);
    bodyEl.replaceChildren(p);
  }

  // Duplicated from blog.js so each page's script stands alone.
  function formatDate(iso) {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric",
    });
  }

  var slug = new URLSearchParams(location.search).get("post");
  var meta = typeof POSTS !== "undefined" && POSTS.find(function (p) {
    return p.slug === slug;
  });

  if (!meta) {
    fail("There is no post with that address.");
    return;
  }

  titleEl.textContent = meta.title;
  document.title = meta.title + " — vladgeek.com";
  dateEl.dateTime = meta.date;
  dateEl.textContent = formatDate(meta.date);

  fetch("posts/" + meta.slug + ".md")
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.text();
    })
    .then(function (markdown) {
      if (typeof marked !== "undefined") {
        bodyEl.innerHTML = marked.parse(markdown);
      } else {
        // marked failed to load; raw Markdown beats an empty page.
        var pre = document.createElement("pre");
        pre.textContent = markdown;
        bodyEl.replaceChildren(pre);
      }
    })
    .catch(function () {
      fail("The post file could not be loaded.");
    });
})();

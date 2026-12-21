/* Builds the post index from POSTS, defined in posts/manifest.js. */
(function () {
  var list = document.getElementById("post-list");
  if (!list || typeof POSTS === "undefined") return;

  // The T00:00:00 pins the date to local time. Without it a bare "Y-M-D" is
  // parsed as UTC and can render a day early west of Greenwich.
  function formatDate(iso) {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric",
    });
  }

  var posts = POSTS.slice().sort(function (a, b) {
    return b.date.localeCompare(a.date); // newest first
  });

  posts.forEach(function (post) {
    var item = document.createElement("li");
    item.className = "post-item";

    var time = document.createElement("time");
    time.className = "post-date";
    time.dateTime = post.date;
    time.textContent = formatDate(post.date);

    var body = document.createElement("div");

    var link = document.createElement("a");
    link.className = "post-title";
    link.href = "post.html?post=" + encodeURIComponent(post.slug);
    link.textContent = post.title;

    var summary = document.createElement("p");
    summary.className = "post-summary";
    summary.textContent = post.summary;

    body.appendChild(link);
    body.appendChild(summary);
    item.appendChild(time);
    item.appendChild(body);
    list.appendChild(item);
  });

  if (posts.length === 0) {
    var empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Soon.";
    list.replaceWith(empty);
  }
})();

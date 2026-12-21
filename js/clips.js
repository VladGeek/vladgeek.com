/* Click-to-play YouTube clips: a thumbnail button (.clip-play, data-yt="<id>")
 * becomes the real player on click, so nothing loads from YouTube before that.
 * Listens on document because the post body is rendered after this runs.
 */
(function () {
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".clip-play");
    if (!btn) return;

    var id = btn.getAttribute("data-yt");
    if (!/^[\w-]{11}$/.test(id)) return; // YouTube IDs are 11 chars

    var frame = document.createElement("iframe");
    frame.src = "https://www.youtube-nocookie.com/embed/" + id +
      "?autoplay=1&rel=0&cc_load_policy=0&playsinline=1";
    frame.title = btn.getAttribute("aria-label") || "YouTube video";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;

    btn.replaceWith(frame);
  });
})();
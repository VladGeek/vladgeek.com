/* Published posts. blog.js sorts by date; order here is irrelevant.
 *
 * Nothing loads a file that isn't listed, so this is also the allowlist
 * post.html checks its query string against.
 *
 *   slug    file name without ".md"
 *   title   post heading, and link text on the index
 *   date    "YYYY-MM-DD"
 *   summary one sentence, index only
 */
var POSTS = [
  {
    slug: "temporary-answers",
    title: "Temporary Answers",
    date: "2026-08-16",
    summary: "My temporary answers to the three big decisions.",
  },
	{
    slug: "whats-left-after-ai-automation",
    title: "What's Left to Do After AI Automation?",
    date: "2026-12-21",
    summary: "What's left for us to do once machines can do almost everything better.",
  },
];
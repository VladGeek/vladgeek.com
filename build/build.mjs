/* Builds the blog: node build/build.mjs
 *
 * Reads   posts/manifest.js, posts/*.md, build/template.html
 * Writes  blog/<slug>/index.html, the list in blog.html, sitemap.xml
 *
 * The blog/ folder is deleted and rebuilt every time, so never edit it by hand.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";

const SITE = "https://vladgeek.com";
const { marked } = createRequire(import.meta.url)("./marked.min.js");

const file = (path) => new URL("../" + path, import.meta.url);
const read = (path) => readFileSync(file(path), "utf8");

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const formatDate = (iso) => new Date(iso).toLocaleDateString("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

/* 1. Read everything first, so a mistake stops the build before it writes. */
const context = {};
vm.runInNewContext(read("posts/manifest.js"), context);

const posts = context.POSTS.map((post) => {
  if (!/^[a-z0-9-]+$/.test(post.slug)) throw new Error(`Bad slug: "${post.slug}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date)) throw new Error(`Bad date in "${post.slug}"`);
  if (!post.title || !post.summary) throw new Error(`Missing title or summary in "${post.slug}"`);
  return {
    slug: post.slug,
    title: escape(post.title),
    summary: escape(post.summary),
    date: post.date,
    dateText: formatDate(post.date),
    url: `${SITE}/blog/${post.slug}/`,
    body: marked.parse(read(`posts/${post.slug}.md`)),
  };
}).sort((a, b) => b.date.localeCompare(a.date)); // newest first

const template = read("build/template.html");
const blog = read("blog.html");
const listArea = /(<!-- posts:start -->)[\s\S]*(<!-- posts:end -->)/;
if (!listArea.test(blog)) throw new Error("blog.html is missing its posts:start / posts:end comments");

/* 2. One page per post: fill each {{name}} in the template. */
const pages = posts.map((post) => template.replace(/{{(\w+)}}/g, (_, name) => {
  if (!(name in post)) throw new Error(`Unknown {{${name}}} in build/template.html`);
  return post[name];
}));

rmSync(file("blog/"), { recursive: true, force: true });
posts.forEach((post, i) => {
  mkdirSync(file(`blog/${post.slug}/`), { recursive: true });
  writeFileSync(file(`blog/${post.slug}/index.html`), pages[i]);
});

/* 3. The list on the blog page. */
const list = posts.map((post) => `
      <li class="post-item">
        <time class="post-date" datetime="${post.date}">${post.dateText}</time>
        <div>
          <a class="post-title" href="/blog/${post.slug}/">${post.title}</a>
          <p class="post-summary">${post.summary}</p>
        </div>
      </li>`).join("");
writeFileSync(file("blog.html"), blog.replace(listArea, (_, start, end) => `${start}${list}\n      ${end}`));

/* 4. The sitemap, which tells search engines what exists. */
const urls = [`${SITE}/`, `${SITE}/blog`, `${SITE}/about`, ...posts.map((post) => post.url)];
writeFileSync(file("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`);

console.log(`Built ${posts.length} posts.`);
/**
 * ATOM FEED — /journal/feed.xml
 *
 * §14: "Confirmed, because there is a journal. Full content rather than
 * excerpts, at /journal/feed.xml, linked from every page head. It is the
 * single best mechanism for repeat crawling and, unlike llms.txt, feeds are
 * a thirty-year-old convention that everything already knows how to read."
 *
 * Atom rather than RSS, as specified. Hand-built rather than via a helper
 * because the helpers all emit RSS 2.0 and excerpt by default, and both
 * of those are the wrong choice here.
 */

import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { canonical } from '../../lib/facts';
import { absoluteUrl } from '../../lib/routes';

const escape = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const GET: APIRoute = async () => {
  const posts = (await getCollection('journal', ({ data }) => data.draft !== true)).sort(
    (a, b) => b.data.datePublished.valueOf() - a.data.datePublished.valueOf(),
  );

  // Render each post's Markdown to HTML so the feed carries the full text,
  // not a teaser. A feed of excerpts asks every reader to click, which is
  // the behaviour §14 chose Atom to avoid.
  const container = await AstroContainer.create();
  const entries = await Promise.all(
    posts.map(async (post) => {
      const { Content } = await render(post);
      const html = await container.renderToString(Content);
      const url = absoluteUrl(`/journal/${post.id}`);
      const updated = (post.data.dateModified ?? post.data.datePublished).toISOString();
      return `  <entry>
    <title>${escape(post.data.title)}</title>
    <link href="${url}" />
    <id>${url}</id>
    <published>${post.data.datePublished.toISOString()}</published>
    <updated>${updated}</updated>
    <summary>${escape(post.data.standfirst)}</summary>
    <content type="html">${escape(html)}</content>
    <author><name>${escape(canonical.photographerName)}</name></author>
  </entry>`;
    }),
  );

  const updated =
    posts.length > 0
      ? (posts[0].data.dateModified ?? posts[0].data.datePublished).toISOString()
      : new Date().toISOString();

  const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en-CA">
  <title>${escape(canonical.businessName)} journal</title>
  <subtitle>Answers to the questions families ask before a session.</subtitle>
  <link href="${absoluteUrl('/journal/feed.xml')}" rel="self" />
  <link href="${absoluteUrl('/journal')}" />
  <id>${absoluteUrl('/journal')}</id>
  <updated>${updated}</updated>
  <author><name>${escape(canonical.photographerName)}</name></author>
${entries.join('\n')}
</feed>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  });
};

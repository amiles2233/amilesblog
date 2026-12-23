import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import { getPosts, postUrl } from '../lib/posts';
import { SITE } from '../lib/site';

// Kept at /index.xml, with full post content, so existing subscribers don't have to change anything.
export async function GET(context: APIContext) {
  const site = context.site!;
  const container = await AstroContainer.create();
  const items = await Promise.all(
    (await getPosts()).map(async (post) => {
      const { Content } = await render(post);
      const html = await container.renderToString(Content);
      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.date,
        link: postUrl(post),
        categories: post.data.categories,
        // Feed readers need absolute URLs, and have no use for syntax highlighting spans.
        content: html
          .replace(/<\/?span[^>]*>/g, '')
          .replace(/ (src|href)="\//g, ` $1="${site.origin}/`),
      };
    }),
  );
  return rss({ title: SITE.title, description: SITE.description, site, items });
}

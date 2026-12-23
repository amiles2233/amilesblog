import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Taxonomy = 'categories' | 'tags';

/** Published posts, newest first. Drafts only show up in `npm run dev`. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Dates are calendar days, so always read them as UTC. */
export function urlParts(post: Post) {
  const [year, month] = post.data.date.toISOString().split('-');
  return { year, month, slug: post.id };
}

/** /:year/:month/:slug/ matches the URLs the blog has used since 2017. */
export function postUrl(post: Post) {
  const { year, month, slug } = urlParts(post);
  return `/${year}/${month}/${slug}/`;
}

export function formatDate(date: Date, options: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(date);
}

export function termSlug(term: string) {
  return term.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
}

export function termUrl(kind: Taxonomy, term: string) {
  return `/${kind}/${termSlug(term)}/`;
}

/** Every category or tag with its posts, most used first. */
export function groupByTerm(posts: Post[], kind: Taxonomy) {
  const groups = new Map<string, Post[]>();
  for (const post of posts) {
    for (const term of post.data[kind]) groups.set(term, [...(groups.get(term) ?? []), post]);
  }
  return [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

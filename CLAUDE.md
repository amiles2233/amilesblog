# Aaron's Analytics Blog

A static blog built with [Astro](https://docs.astro.build). Posts are Markdown files. Netlify builds the site and serves it at https://amiles.netlify.app.

## Commands

- `npm run dev`: local site at http://localhost:4321, including drafts
- `npm run check`: type-check and full build. Run this before calling any change done.

## Writing a post

Each post is a folder in `src/content/posts/`, named `YYYY-MM-DD-short-name/`, with an `index.md` and its images:

```markdown
---
title: Which Fantasy Football Site had the Best Week 3 Performance?
description: One or two sentences. Shown on the home page, in search results and in the RSS feed.
date: 2019-09-25
slug: which-fantasy-football-site-had-the-best-week-3-performance
categories:
- Football
tags:
- nfl
- viz
draft: true
---
```

- The URL is `/YYYY/MM/slug/`, taken from `date` and `slug`. Never change either on a published post, because that breaks existing links.
- New posts start with `draft: true`. Only Aaron decides when to remove it.
- Reuse existing categories and tags where they fit (see `/categories/` and `/tags/`).
- Images: put them next to `index.md` and write `![what the chart shows](./chart.png)`. Alt text should state the finding.
- Code: use fenced blocks with a language. Put printed output in its own `text` block right after the code.
- Tables: plain Markdown. Long or wide ones scroll automatically.
- Interactive charts: save the Plotly figure as JSON in `public/charts/` (Python: `fig.write_json(...)`), then add the line below. Only the basic Plotly bundle is loaded (scatter, bar and pie). For a wide chart, add `data-min-width="700"` so it scrolls on phones.

  ```html
  <div class="plotly-chart" data-src="/charts/name.json" role="img" aria-label="What the chart shows"></div>
  ```

## Voice

Posts are written in Aaron's voice, so drafts should sound like the existing ones:

- First person and conversational, with the odd joke or aside.
- Open with why the question is interesting, then the data, the method and what came out of it.
- Show the code and its real output, and explain it in plain language as you go.
- Say what the analysis can't tell you.

Never invent results, numbers, quotes or personal details. If something is missing from the notes, leave a clear `TODO` and ask.

## Where things are

- `src/lib/site.ts`: site title, description and footer links
- `src/pages/about.md`: About page
- `src/styles/global.css`: all styling; colors and fonts are at the top
- `src/content.config.ts`: allowed front matter
- `netlify.toml`: build settings and redirects from the old site

Posts from 2017 to 2020 were converted from R Markdown. Their code is a historical record: don't rerun or modernize it unless asked.

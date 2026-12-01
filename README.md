# Recipes

A family recipe collection built with [Hugo](https://gohugo.io/) and a small
hand-drawn stylesheet (in the spirit of PaperCSS). Search is powered by
[Pagefind](https://pagefind.app/).

Live site: <https://davidschober.github.io/recipes/>

## Features

- **Made for cooking from a phone**: large, high-contrast text that follows
  your browser's font size, big tap targets, and dark mode.
- **Check things off as you go**: on a recipe page, every ingredient and step
  (except in *Description* and *Notes*) becomes a checkbox. Your progress is
  saved in the browser per recipe; **Clear checks** resets it.
- **Keep screen on**: a toggle (on browsers that support the Screen Wake Lock
  API) that stops the phone from sleeping while you cook.
- **Search** with category and tag filters at `/search/` (`?q=pasta` links
  work; old `?s=` links still work too).
- Prints cleanly: printing a recipe hides the navigation and buttons.

## Requirements

- Hugo **0.166+** (extended)
- Node **18+** (for Pagefind, installed through npm)

```sh
npm install
```

## Local development

```sh
npm run dev
```

This builds the site, builds the Pagefind index into `public/pagefind/`, and
starts `hugo server` at <http://localhost:1313/recipes/>.

Pagefind indexes the built HTML, so the search index only refreshes when you
re-run `npm run dev` (or `npm run build`). Edits to templates and recipes
still live-reload.

## Building for production

```sh
npm run build   # hugo --gc --minify && pagefind --site public
```

GitHub Actions (`.github/workflows/gh-pages.yml`) runs this on every push and
pull request, and deploys `public/` to the `gh-pages` branch on pushes to `main`.

## Adding a recipe

```sh
hugo new --kind recipe content/my-recipe.md
```

Recipes are markdown with front matter (`title`, `categories`, `tags`,
`prepTime`, `cookTime`, `servings`) and `## Description`, `## Ingredients`,
`## Directions`, `## Notes` sections. See `archetypes/recipe.md`.

### Photos

- **Recipe photo**: put `assets/<recipe-title-urlized>.jpg` in place (for example,
  `assets/torta-verde.jpg` for "Torta Verde").
- **Category photo**: same rule with the category name (for example,
  `assets/desserts.jpg`).

Hugo resizes these to responsive WebP automatically.

## Project layout

```
assets/css/main.css     the whole stylesheet
assets/js/site.js       checklists, wake lock, search setup (progressive enhancement)
layouts/baseof.html     page shell
layouts/home.html       home page (category cards)
layouts/page.html       a recipe
layouts/term.html       one category / tag
layouts/taxonomy.html   list of categories / tags
layouts/siteindex.html  "All Recipes"
layouts/search.html     search page (Pagefind UI)
layouts/home.json       /index.json endpoint
layouts/home.markdown.md  /index.md endpoint
```

## Extras

- **JSON** of all recipes: `/recipes/index.json`
- **Markdown** of all recipes: `/recipes/index.md`

### Creating a PDF book

```sh
curl "https://davidschober.github.io/recipes/index.md" \
  | pandoc --toc --toc-depth=2 --top-level-division=chapter -V book -o ~/Desktop/recipes.pdf
```

## Data migrations using front matter

Helper scripts in `scripts/` use the
[python-frontmatter](https://pypi.org/project/python-frontmatter/) library
(see `pyproject.toml`). For example, `scripts/metaa-to-content.py` moves
`description` / `ingredients` / `directions` / `notes` from front matter into
the markdown body.

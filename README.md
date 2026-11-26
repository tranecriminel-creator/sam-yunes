# Sam Yunes portfolio

A static site with no build step. To view it, open `index.html` in a browser. To change it, edit the files in any code editor.

```
index.html               landing page; each project card opens its page in work/
work/<project>.html      one page per project (15), imported from Behance
css/styles.css           all styles; colours, radii and timing live in :root at the top
js/main.js               work filters, scroll reveals and the animated artboard background
images/                  logo, favicon, portrait
images/work/             project covers used on the cards and in next/previous links
images/projects/<name>/  the boards of each project, numbered in Behance order (01, 02…)
.claude/                 local preview server (not part of the site; skip it when uploading)
```

## Before publishing

- **Testimonials**: the four quotes in the `#clients` section of `index.html` are fictional placeholders. Replace them with real client quotes, with each client's permission.
- **Email**: the contact button uses `sam.yunes@yahoo.fr`. It appears in `index.html` and every file in `work/`, so search the whole folder for `mailto:` to change it.

## Project pages

Each page in `work/` has the project title, a one-line description, a facts list (year, discipline, tools, format), the boards, and links to the previous and next projects.

- **Write the project story**: each page has a comment, `<!-- Add the story of this project here -->`, under the description. Replace it with a `<div class="story"><p>…</p></div>` that covers the brief, the idea and the result. The Sakura page already has one, taken from its Behance description.
- **Swap or reorder boards**: boards are plain `<img>` tags inside `<div class="boards">`. Reorder the tags, or replace a file in `images/projects/<name>/`. Keep the `width` and `height` attributes matching the image so the page doesn't jump while it loads.
- **Images side by side**: wrap them in `<div class="board-row" style="--cols:2">`.
- **Videos**: the GoSIM and Haraka videos are embedded players that stream from Behance (Adobe), so they only play online.

## Adding a project

1. Put the cover in `images/work/` and the boards in `images/projects/<name>/`.
2. Copy an existing page in `work/`, rename it, and change the title, description, facts, boards and Behance link.
3. In `index.html`, copy one `<a class="card">` block in `#work` and point its `href` to `work/<name>.html`. Set `data-cat` to `branding` or `motion` so the filters pick it up. Add the class `wide` to make the card span half the row instead of a third.
4. Update the previous and next links on the pages either side of the new one.

## Other edits

- **Colours**: change the variables at the top of `css/styles.css`. `--accent` is the button blue and `--signal` is the light blue used for lines and markers.
- **Background animation**: the settings are near the end of `js/main.js`. `maxItems` sets how many shapes appear at once, and `DRAW`, `HOLD` and `FADE` set how long each one takes to draw, stay and fade, in seconds.

## Notes

- The FAF logo remake is no longer on Behance (its page returns 404), so its card was removed. Its cover is still in `images/work/faf-logo-remake.jpg` if you want it back.
- The boards are Behance's 1400px versions, about 45 MB across all projects. They only load as visitors scroll to them.

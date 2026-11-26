# Sam Yunes portfolio

A static site with no build step: open `index.html` in a browser to view it, and edit the files in any code editor.

```
index.html            page content and structure
css/styles.css        all styles; colours, radii and timing live in :root at the top
js/main.js            work filters, scroll reveals and the animated artboard background
images/               logo, favicon, portrait
images/work/          project covers, one per card
```

## Before publishing

- **Testimonials**: the four quotes in the `#clients` section of `index.html` are fictional placeholders. Replace them with real client quotes, with each client's permission.
- **Email**: the contact button uses `sam.yunes@yahoo.fr`. Search `index.html` for `mailto:` to change it.

## Common edits

- **Add a project**: copy one `<a class="card">` block in the `#work` section, put its cover in `images/work/`, and set `data-cat` to `branding` or `motion` so the filters pick it up. Add the class `wide` to make the card span half the row instead of a third.
- **Colours**: change the variables at the top of `css/styles.css`. `--accent` is the button blue and `--signal` is the light blue used for lines and markers.
- **Background animation**: the settings are near the end of `js/main.js`. `maxItems` sets how many shapes appear at once, and `DRAW`, `HOLD` and `FADE` set how long each one takes to draw, stay and fade, in seconds.

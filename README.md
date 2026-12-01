# Muhamad Iqhwan – Portfolio

Personal portfolio website, built as a static site for GitHub Pages (no build step).

## Files

```
index.html          all text content (edit here)
assets/style.css    colours, fonts, layout
assets/main.js      animations and interactive parts
img/                photos (WebP), favicon, social preview (og.jpg)
```

## Editing

- **Text**: open `index.html` and change the words between the tags.
- **Photos**: put a new image in `img/` and change the file name in `index.html`.
  Clickable photos use `data-gallery="photo1,photo2"` (file names without `.webp`)
  and `data-caption="Caption 1|Caption 2"`.
- **Fix-it Lab**: the machines, symptoms and fixes are in the `faults` list in `assets/main.js`.
- **Typed roles in the hero**: the `roles` list at the top of `assets/main.js`.
- **Colours**: the variables at the top of `assets/style.css` (`--yel`, `--lav`, `--org`, ...).

## Publish on GitHub Pages

1. Create a public repository named `<your-username>.github.io`.
2. Upload everything in this folder (keep the folder structure).
3. Settings → Pages → Source: *Deploy from a branch*, Branch: `main`, folder `/ (root)`.
4. After a minute the site is live at `https://<your-username>.github.io`.

After it is live, change `og:image` in `index.html` to the full address,
e.g. `https://<your-username>.github.io/img/og.jpg`, so LinkedIn and WhatsApp show the preview picture.

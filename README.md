# muhammadbayoumi.github.io

Personal website of Muhammad Bayoumi — live at **https://muhammadbayoumi.github.io**

Built on the [Supabase Design System](https://supabase.com/design-system). Plain HTML,
CSS and JavaScript with no build step; GitHub Pages serves the `main` branch as is.

**Before changing anything, read [DESIGN.md](DESIGN.md)**: every token, component and
layout rule has a cited source, and new work must follow the same rules.

```
index.html                 the home page
x-addin.html               X-addin installation guide for Excel on Windows
assets/css/x-addin.css     installation steps and theme-aware Windows and Excel illustrations
assets/js/x-addin.js       latest ZIP, release notes and release history from mbiX-hub
cv.html                    the CV as a printable document (content from the LinkedIn profile)
assets/vendor/supabase/    Supabase colour tokens, unmodified (Apache-2.0)
assets/vendor/tailwind/    Tailwind preflight (MIT)
assets/css/tokens.css      fonts, type scale, radius, base layer
assets/css/components.css  Supabase components (sb-*)
assets/css/site.css        page composition (site-*)
assets/js/main.js          theme menu, section tabs, on-this-page list, printing
```

Third-party licences: Supabase (Apache-2.0) in `assets/vendor/supabase/LICENSE`,
Tailwind CSS (MIT) in `assets/vendor/tailwind/LICENSE`, Lucide icons (ISC) inline in
`index.html`, `cv.html` and `x-addin.html`.

## Updating the CV

Edit `cv.html` directly. The page is the CV: its Print button (or the browser's
own print, with Save as PDF) gives the paper version, laid out by the print
rules at the end of `assets/css/site.css`. There is no separate PDF to rebuild.

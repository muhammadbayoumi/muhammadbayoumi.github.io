# muhammadbayoumi.github.io

Personal website of Muhammad Bayoumi — live at **https://muhammadbayoumi.github.io**

Built on the [Supabase Design System](https://supabase.com/design-system). Plain HTML,
CSS and JavaScript with no build step; GitHub Pages serves the `main` branch as is.

**Before changing anything, read [DESIGN.md](DESIGN.md)**: every token, component and
layout rule has a cited source, and new work must follow the same rules.

```
index.html                 the home page
x-addin.html               X-addin installation guide for Excel on Windows
x/index.html               standalone copy of the guide for sharing
assets/css/x-addin.css     installation steps and theme-aware Windows and Excel illustrations
assets/js/x-addin.js       latest ZIP and release notes from the mbiX-hub manifest
cv.html                    the CV as a printable document (content from the LinkedIn profile)
assets/vendor/supabase/    Supabase colour tokens, unmodified (Apache-2.0)
assets/vendor/tailwind/    Tailwind preflight (MIT)
assets/css/tokens.css      fonts, type scale, radius, base layer
assets/css/components.css  Supabase components (sb-*)
assets/css/site.css        page composition (site-*)
assets/js/main.js          theme toggle, section tabs, on-this-page list, printing
```

Third-party licences: Supabase (Apache-2.0) in `assets/vendor/supabase/LICENSE`,
Tailwind CSS (MIT) in `assets/vendor/tailwind/LICENSE`, Lucide icons (ISC) inline in
`index.html`, `cv.html`, `x-addin.html` and `x/index.html`.

## Sharing the installation guide

Use [the short link](https://muhammadbayoumi.github.io/x/) to share the guide
without the portfolio navigation or footer. Both download links point directly to the ZIP.
The full site remains publicly reachable at its own address.

After changing `x-addin.html`, run `node scripts/share-x-addin.mjs` and commit
the refreshed `x/index.html` alongside it. Run `node scripts/share-x-addin.mjs --check`
to verify they match. Both pages use the same styles, scripts and release feed.
The HTML includes a verified ZIP link for browsers without JavaScript or access to
the manifest. When refreshing this fallback, update the version, filename and
both ZIP links in `x-addin.html` before regenerating the shared page.

## Updating the CV

Edit `cv.html` directly. The page is the CV: its Print button (or the browser's
own print, with Save as PDF) gives the paper version, laid out by the print
rules at the end of `assets/css/site.css`. There is no separate PDF to rebuild.

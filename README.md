# jayneborras.com

One-page personal website for Jayne Borras: conductor, educator, composer.

It is a plain static site with no framework and no build step: `index.html`, one stylesheet, one small script. It is hosted free on GitHub Pages.

```
index.html               the whole page
css/site.css             all styles (colors and type scale are tokens at the top)
js/site.js               video player, photo viewer, copy-email button, active nav link
fonts/                   self-hosted WOFF2: Cormorant Garamond + Source Sans 3
assets/img/              optimized images (generated, deployed)
assets/photos-original/  full-size originals (git-ignored, never deployed)
content/bio.md           biography, verbatim from the source page
content/videos.md        the three YouTube videos
scripts/optimize-images.sh
favicon.svg  CNAME  robots.txt  sitemap.xml
```

## Preview locally

```sh
npx serve .
```

Then open the address it prints (usually http://localhost:3000). The copy-email button needs `localhost` or HTTPS, so open the site through the server and not as a file.

## Update the content

**Biography.** `content/bio.md` is the source of record. It is copied word for word from the "About Our Director" section of https://delcochildrenschorus.org/about-us/. To change it, edit `content/bio.md`, then copy the paragraphs into the `#biography` section of `index.html` (one `<p>` per paragraph).

**Videos.** See `content/videos.md`. To swap a video, replace its ID in `index.html`: it appears in the link, in `data-video-id`, and in the thumbnail file names. Then add the ID to the `VIDEOS` list in `scripts/optimize-images.sh` and re-run the script to fetch its thumbnail. Thumbnails are served from this site, so the page sends no request to YouTube until someone presses play. The player then loads from `youtube-nocookie.com`.

**Photos.**
1. Put the full-size JPEG in `assets/photos-original/`.
2. Add a line such as `"New Photo.jpg|new-photo"` to `PHOTOS` in `scripts/optimize-images.sh`.
3. Run the script (see below).
4. In `index.html`, copy one gallery `<li>` and change its file names, `width`/`height` and `alt` text. Every photo needs alt text that describes it.

**Chorus logo.** `assets/photos-original/dccc-logo.png` holds the Delaware County Children's Chorus logo, taken from the PNG inside `dccc-logo-name.svg`. The script turns it into small palette PNGs (`assets/img/dccc-logo-360.png` and `-720.png`). If the chorus sends a true vector logo, replace that file and re-run the script.

**Contact email.** Search `index.html` for the address. It appears in the contact section, the footer and the JSON-LD block.

## Re-run image optimization

```sh
./scripts/optimize-images.sh
```

This needs Node.js, because it runs `sharp-cli` through `npx`. For every photo it writes AVIF and WebP files at 480, 960, 1600 and 2400 px wide to `assets/img/`, skipping any width larger than the original so nothing is upscaled. If a photo's own width falls between two of those sizes (say 2048 px), it is also saved at that full width so no detail is lost. It also rebuilds `assets/img/og-image.jpg` (the 1200×630 image shown when the link is shared) from *Mount Conducting 1 Original*. Commit the new files in `assets/img/`.

## Deploy to GitHub Pages

1. Merge the work into `main` and push.
2. On GitHub, go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then branch **`main`** and folder **`/ (root)`**. Save.
3. Still in **Settings → Pages**, enter `jayneborras.com` as the **Custom domain**. The `CNAME` file in this repo already contains it.
4. At the domain registrar, set these DNS records:

   | Type | Host | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | AAAA (optional, IPv6) | `@` | `2606:50c0:8000::153` |
   | AAAA (optional, IPv6) | `@` | `2606:50c0:8001::153` |
   | AAAA (optional, IPv6) | `@` | `2606:50c0:8002::153` |
   | AAAA (optional, IPv6) | `@` | `2606:50c0:8003::153` |
   | CNAME | `www` | `marioborras.github.io` |

   These addresses were checked against GitHub's documentation on 2026-12-06: [Managing a custom domain for your GitHub Pages site](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Delete any other A, AAAA or ALIAS records for `@`, such as a registrar's "parked" page.
5. DNS can take up to 24 hours to update. Once GitHub shows the domain check as passed, tick **Enforce HTTPS**.
6. Optional but recommended: verify the domain under your GitHub account (**Settings → Pages → Verified domains**) so no one else can claim it.

Hosting is free. The only cost is the domain registration, about $10–12 a year.

## Browser support

The page uses modern, native web features and degrades gracefully where they are missing:

- **Scroll-driven animations** (header background and fade-in reveals) are inside `@supports`. Without them the header is always solid and content simply shows.
- **View Transitions** (the photo viewer zoom) is skipped where unsupported.
- **Popover** (the mobile menu) is native.
- **`scroll-target-group`** highlights the active nav link. A small `IntersectionObserver` fallback covers other browsers.
- **`prefers-reduced-motion`** turns off every movement: the hero zoom and rise, reveals, hover lifts and transitions.
- **Dark mode** follows `prefers-color-scheme`.

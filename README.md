# Zunx Client website

Static site (no build step).

## Publish on GitHub Pages
1. Put all these files in the root of your repo (keep `.github/` and `.nojekyll`).
2. Repo **Settings > Pages > Source: GitHub Actions**.
3. Push to `main`. The site appears at `https://<user>.github.io/<repo>/`.

Installers come from this repo's **Releases** (see `githubRepo` in `config.json`).
For a custom domain, add a `CNAME` file and update the `og:url` / `og:image` links in the HTML.

## Look
- Dark and light theme: the switch is in the top bar, the choice is remembered, and the first visit follows the visitor's system setting. Colours live in the two variable blocks at the top of `site.css`.
- The only ads left are the sponsored link that opens in a new tab when someone presses Download for the launcher (`download.html`) or for an add-on (`addon/index.html`). The link is the `SMARTLINK` / `AD` constant in those pages.

## Add-ons store
The add-ons store is the `addon/` folder: `https://<user>.github.io/<repo>/addon/` (live: https://zunxclient.github.io/zunxclient/addon/). See `addon/README.md`. The launcher's Add-ons page links to it.

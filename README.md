# Joe Bohannon Static Mirror

Static mirror of https://joebohannon.com/ for the `DiscoGroup/joeb` GitHub Pages repository.

The site has been rewritten for project-page hosting at:

https://discogroup.github.io/joeb/

## Local Preview

From the parent directory:

```sh
python3 -m http.server 4176
```

Then open:

```text
http://localhost:4176/joeb/
```

Serving from the parent directory is intentional because production URLs are rooted at `/joeb/`.

## Notes

- `.nojekyll` keeps GitHub Pages from processing the static mirror.
- `_headers`, `netlify.toml`, and `vercel.json` preserve the reference site's intended security headers for hosts that support custom headers.
- GitHub Pages does not apply repository-defined security headers.

# TANDEM — Data & Process Acceleration

Static, dependency-free executive profile website for Dr. Lukas Karge and Lennart Kraft.

## Preview locally

Open `index.html` directly in a browser, or run a small local server from the repository root:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Assets

The current repository assets are referenced from the root using relative paths:

- `lukas-portrait-blue.png`
- `lennart-portrait-blue.png`
- `Lukas-Karge-CV.pdf`
- `Lennart-Kraft-CV.pdf`
- `favicon.svg`

If a portrait is missing, the page displays a neutral name placeholder instead of a broken image.

## Deploy with GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings → Pages**.
3. Select **Deploy from a branch**, choose the desired branch and `/ (root)`.
4. Save and open the generated Pages URL.

All site links use relative paths, so the page also works when hosted below a repository subpath.

## Design and content updates

The electric-blue accent is controlled globally by `--accent` in `styles.css`; signal red is intentionally limited to a small header detail.

Page copy is structured in semantic sections in `index.html`: hero, profile, impact, business stream, experience, and footer. Styling and responsive behavior live in `styles.css`; scroll reveal, image fallbacks, mobile navigation, and progress behavior live in `script.js`.

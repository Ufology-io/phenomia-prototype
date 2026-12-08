# Phenomia

Investment intelligence prototype — static HTML, CSS and JavaScript (ES modules).

## Local development

```sh
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000/ in a browser. No npm dependencies or build step are needed.

## Deployment

GitHub Pages deploys the `site/` directory using GitHub Actions on pushes to `main`. Pull requests run validation; manual deployment is available in Actions.

Production: https://ufology-io.github.io/phenomia-prototype/

## Data and scope

The recovered application defaults to `site/data/research.json`. Additional datasets: `demo.json`, `bsport.json` and `inari.json` (select with `?dataset=demo`, `?dataset=bsport` or `?dataset=inari`). The CSV example is derived from the demo startups collection. Profiles and follows are stored in browser localStorage; imported datasets are held in memory. Semantic search and MCP require a future backend.

This migration retains the recovered JavaScript, CSS and JSON data, uses a clean HTML entry point and omits the original hosting platform's injected widgets and challenge scripts. Google Fonts remains an external stylesheet dependency. The site and its datasets are public; do not commit secrets or private information.

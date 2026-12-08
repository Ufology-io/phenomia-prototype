# Phenomia

Investment intelligence prototype.

## Migration status

The original source code has not been imported yet. The `site/` directory will contain the static site to publish; `site/index.html` must exist before deployment. No reconstructed placeholder is published.

## GitHub Pages

In Settings → Pages → Build and deployment, select **GitHub Actions**. The workflow validates the static site on pull requests and publishes changes to `main`. If the original project requires a build step, adapt the workflow to build its actual framework and upload its output instead of `site/`.

Expected site URL: https://ufology-io.github.io/phenomia-prototype/

Use relative asset paths and keep secrets and private data out of this public repository.

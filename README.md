# WP Superpowers

WP Superpowers is a modular WordPress toolkit that combines developer tools,
admin customization, media management, performance controls, security
hardening, and content utilities in one plugin. Enable only the modules a site
needs and manage them from a searchable React-powered dashboard.

[Download the latest release](https://github.com/BuffDave/wp-superpowers/releases/latest)

## Features

- **Developer tools:** Debug Bar, Error Log Viewer, REST API Inspector, and Code
  Snippets.
- **Admin and client experience:** Menu Editor, Login Branding (custom or site
  logo), Clean Dashboard, and White Label controls.
- **Media library:** folders in Media Library; missing alt text, unused media
  (deeper scan of post meta and options), replace/rename/regenerate, browser-side
  image compression with optional server-side fallback, and image conversion.
- **Performance:** Heartbeat Control, disabled embeds and emojis, selective
  database cleanup (including expired transients), and core-aware image lazy loading.
- **Security:** XML-RPC controls, login limiting, hardening toggles, custom login
  URLs, two-factor authentication, and role editing.
- **Content and editor tools:** quick custom post types, a meta inspector,
  custom fields (REST-exposed meta), and post duplication.
- **Mail and forms:** SMTP delivery and a contact form builder.
- **SEO and utilities:** redirect management, 404 monitoring with one-click
  redirect creation, maintenance mode (built-in page, WordPress page, or external
  URL), WordPress core or flat XML sitemaps, and content/settings export.

Disabled modules do not register their runtime hooks, so each site can keep its
active feature set focused.

## Requirements

- WordPress 6.0 or later
- PHP 7.4 or later

The release archive includes compiled admin assets. Node.js and Composer are
needed only for development.

## Installation

### From a release

1. [Download the latest release](https://github.com/BuffDave/wp-superpowers/releases/latest).
2. In WordPress, go to **Plugins > Add New Plugin > Upload Plugin**.
3. Upload the release ZIP, install it, and activate **WP Superpowers**.
4. Open **Superpowers** in the WordPress admin menu and enable the modules you
   need.

### From source

1. Clone the repository into `wp-content/plugins/wp-superpowers`.
2. Install the development dependencies and build the admin assets as described
   below.
3. Activate **WP Superpowers** from the WordPress Plugins screen.

## Development setup

The project uses Composer for PHP tooling and npm for the React/Sass build.
Node.js 24 is used in CI.

```bash
composer install
npm ci
npm run build
```

Use `npm start` to rebuild front-end assets while files change. Run the PHP
coding standards checks with:

```bash
composer phpcs
```

## Packaging a release ZIP

Official releases are built by `.github/workflows/release.yml`, which runs
`npm ci`, `npm run build`, then packs the plugin with `rsync` using
`.distignore`.

To build the same style of installable ZIP locally on Windows:

```powershell
powershell -ExecutionPolicy Bypass -File .\bin\build-zip.ps1
```

That script installs dependencies, builds assets, and writes
`wp-superpowers.zip` in the repo root with a top-level `wp-superpowers/`
folder for WordPress uploads. Keep `.distignore` as the source of truth for
what is left out of the archive (`src/`, `bin/`, `tests/`, tooling files,
source maps, and dependency trees).

## Architecture

- `wp-superpowers.php` — plugin bootstrap, constants, and autoload fallback.
- `includes/Core/` — plugin lifecycle, settings, and module registration.
- `includes/Admin/` — the admin page and REST API controllers used by the
  dashboard.
- `includes/Modules/` — self-contained modules grouped by feature category.
- `src/` — React and Sass source for the admin and media experiences.
- `build/` — compiled assets shipped with releases.
- `languages/` — translation files and placeholders.
- `bin/` — build scripts (`build.mjs`, `build-zip.ps1`).
- `tests/` — local smoke fixtures; excluded from release ZIPs via `.distignore`.

Modules implement the shared module contract and are registered by the module
manager. Enabled modules boot their own WordPress hooks; the REST layer exposes
module state and settings to the admin dashboard.

## Contributing

Issues and pull requests are welcome. Before opening a pull request:

1. Create a focused branch from the default branch.
2. Follow the WordPress Coding Standards and the project's naming conventions.
3. Run `composer phpcs` and `npm run build`.
4. Describe the behavior change and how it was tested.

Please avoid committing generated dependency directories such as `vendor/` and
`node_modules/`.

## License

WP Superpowers is licensed under the
[GNU General Public License v2.0 or later](https://www.gnu.org/licenses/gpl-2.0.html).

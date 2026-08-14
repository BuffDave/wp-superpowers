=== WP Superpowers ===
Contributors: wpsuperpowers
Tags: modular, performance, security, developer, media
Requires at least: 6.0
Tested up to: 7.0
Requires PHP: 7.4
Stable tag: 1.1.3
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Replace a collection of single-purpose plugins with one modular toolkit of toggleable developer, admin, media, performance, and security features.

== Description ==

WP Superpowers is a modular toolkit that replaces a pile of single-purpose
plugins with one curated set of toggleable "superpowers."

Enable only what you need:

* **Dev Tools** - Debug Bar, Error Log Viewer, REST API Inspector, and Code Snippets.
* **Admin / Client UX** - Menu Editor, Login Branding, Clean Dashboard, and White Label controls.
* **Media Library** - folders, missing alt-text checks, unused-media cleanup, and replace-in-place workflows.
* **Performance** - Heartbeat Control, disabled embeds and emojis, database cleanup, and image lazy loading.
* **Security** - XML-RPC controls, login limiting, hardening toggles, custom login URLs, two-factor authentication, and role editing.
* **Content / Editor** - quick custom post types, a meta inspector, custom fields, and post duplication.
* **Mail & Forms** - SMTP delivery and a contact form builder.
* **SEO & Utility** - redirect management, 404 monitoring, maintenance mode, XML sitemaps, and content/settings export.

A modern admin dashboard lets you search, filter by category, and configure each
module without leaving the Superpowers screen. Disabled modules do not register
their runtime hooks, keeping each site's active feature set focused.

== Installation ==

1. Download the latest release ZIP from https://github.com/BuffDave/wp-superpowers/releases/latest.
2. In WordPress, go to **Plugins > Add New Plugin > Upload Plugin**.
3. Upload the ZIP, then install and activate **WP Superpowers**.
4. Open **Superpowers** in the admin menu and enable the modules you need.

Release packages include the compiled admin assets; no build step is required.

For a manual installation, upload the `wp-superpowers` folder to
`/wp-content/plugins/` and activate the plugin from the Plugins screen.

== Frequently Asked Questions ==

= Will enabling every module slow my site down? =

No. Each module only registers its hooks when enabled. Disabled modules have essentially zero runtime cost.

= Do I still need Query Monitor / Redirection / etc.? =

For many sites, no — that's the point. Pick the Superpowers that cover your use case. Advanced workflows may still prefer a dedicated plugin.

= Is Content & Settings Export a full site backup? =

No. It exports posts/pages and Superpowers options as JSON. Use a dedicated backup plugin for files, database dumps, and offsite storage.

= Where can I report a bug or request a feature? =

Open an issue at https://github.com/BuffDave/wp-superpowers/issues.

== Changelog ==

= 1.1.3 =
* Preserve dashboard search and scroll position when toggling modules on or off.
* Maintenance Mode can use a built-in page, a WordPress page you designed, or an external URL.
* XML Sitemap can coexist with WordPress core sitemaps or publish a flat Superpowers sitemap.
* Unused Media scan now checks post meta and options; database cleanup supports selective tasks and expired-only transients.
* 404 Monitor can create redirects into Redirect Manager; Login Branding can use the site logo.
* Custom fields register meta for REST/block editor; image compress adds an optional server-side fallback.
* Informational compatibility notices when overlapping SMTP, hide-login, or SEO plugins are active.
* Split Media Library tools into focused modules (missing alt text, unused media, media replace).

= 1.1.0 =
* Split REST actions, dashboard panels, and Media Organizer tools into focused components.
* Centralized plugin option storage and tightened disabled-module REST access.
* Fixed stale login-attempt data, repeated 404 logging, unnecessary menu writes, and form email sanitization.
* Excluded SMTP passwords from content and settings exports.
* Expanded installation, development, architecture, and contribution documentation.
* Improved the WordPress.org plugin description and release metadata.

= 1.0.0 =
* Initial release with modular framework and core superpower modules.
* Media Library Organizer (folders, alt text, unused media, replace).
* Login Branding extras, Custom Login URL, and email Two-Factor Auth.
* Custom Fields Builder, Duplicate Post, SMTP Mailer, Contact Form Builder.
* Role Editor, XML Sitemap, Image Lazy-Load, Content & Settings Export.

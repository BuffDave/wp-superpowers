=== WP Superpowers ===
Contributors: wpsuperpowers
Tags: modular, performance, security, developer, admin, media, smtp
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

You don't need another plugin. You just have to pick the right one.

== Description ==

**WP Superpowers** is a modular toolkit that replaces a pile of single-purpose plugins with one curated set of toggleable "superpowers."

Enable only what you need:

* **Dev Tools** — Debug Bar, Error Log Viewer, REST API Inspector, Code Snippets
* **Admin / Client UX** — Menu Editor, Login Branding, Clean Dashboard, White Label
* **Media Library** — Folders, missing alt-text finder, unused media cleanup, replace-in-place
* **Performance** — Heartbeat Control, Disable Embeds & Emojis, Database Cleanup, Image Lazy-Load
* **Security** — Disable XML-RPC, Login Attempt Limiter, Hardening Toggles, Custom Login URL, Two-Factor Auth, Role Editor
* **Content / Editor** — Quick Custom Post Types, Meta Inspector, Custom Fields Builder, Duplicate Post
* **Mail & Forms** — SMTP Mailer, Contact Form Builder
* **SEO & Utility** — Redirect Manager, 404 Monitor, Maintenance Mode, XML Sitemap, Content & Settings Export

A modern React admin dashboard lets you search, filter by category, and configure each module without leaving the Superpowers screen.

== Installation ==

1. Upload the `wp-superpowers` folder to `/wp-content/plugins/`
2. Activate the plugin through the 'Plugins' menu in WordPress
3. Open **Superpowers** in the admin menu and toggle the modules you need

Pre-built admin assets are included in `build/`. To rebuild after editing the React UI:

`npm install && npm run build`

== Frequently Asked Questions ==

= Will enabling every module slow my site down? =

No. Each module only registers its hooks when enabled. Disabled modules have essentially zero runtime cost.

= Do I still need Query Monitor / Redirection / etc.? =

For many sites, no — that's the point. Pick the Superpowers that cover your use case. Advanced workflows may still prefer a dedicated plugin.

= Is Content & Settings Export a full site backup? =

No. It exports posts/pages and Superpowers options as JSON. Use a dedicated backup plugin for files, database dumps, and offsite storage.

== Changelog ==

= 1.0.0 =
* Initial release with modular framework and core superpower modules.
* Media Library Organizer (folders, alt text, unused media, replace).
* Login Branding extras, Custom Login URL, and email Two-Factor Auth.
* Custom Fields Builder, Duplicate Post, SMTP Mailer, Contact Form Builder.
* Role Editor, XML Sitemap, Image Lazy-Load, Content & Settings Export.

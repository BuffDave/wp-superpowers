# WP Superpowers – Cursor Rules

Drop the `.cursor/` folder into the root of your **WP Superpowers** plugin project (or merge it if you already have one). Cursor picks these up automatically — no restart needed.

These rules are pre-filled with the naming convention for this plugin:

| Element                             | Value                                                                 |
| ----------------------------------- | --------------------------------------------------------------------- |
| Plugin slug / text domain           | `wp-superpowers`                                                      |
| Function/hook/option prefix         | `wp_superpowers_`                                                     |
| Class prefix                        | `WP_Superpowers_`                                                     |
| Namespace (if using Composer/PSR-4) | `WP_Superpowers\`                                                     |
| Constants                           | `WP_SUPERPOWERS_VERSION`, `WP_SUPERPOWERS_PATH`, `WP_SUPERPOWERS_URL` |
| REST namespace                      | `wp-superpowers/v1`                                                   |
| Main plugin file                    | `wp-superpowers.php`                                                  |

## What's included

- `00-wordpress-core.mdc` — always-on baseline (prefixing, ABSPATH check, sanitize/escape, WPCS basics). Loads on every request.
- `php-coding-standards.mdc` — WPCS style rules. Auto-attaches to `*.php` files.
- `plugin-architecture.mdc` — file layout, plugin headers, hooks, activation/deactivation/uninstall. Auto-attaches to `*.php` files.
- `security.mdc` — nonce, capability, sanitization, and SQL checklist. Auto-attaches to `*.php` files.
- `assets-and-i18n.mdc` — script/style enqueuing and translation conventions. Auto-attaches to `*.php` and `*.js` files.

## Customizing

- If you ever rename the plugin, find-and-replace `wp_superpowers` / `WP_Superpowers` / `wp-superpowers` throughout.
- Edit the `globs` in each file's frontmatter if you want a rule to scope more/less broadly.
- Set `alwaysApply: true` on any file you want loaded into every single request (keep those short — everything in an always-apply rule eats into your context budget on every message).

## Adding more rules

Create additional `.mdc` files under `.cursor/rules/` for things specific to your plugin, e.g. `woocommerce.mdc` if you're extending WooCommerce, or `gutenberg-blocks.mdc` if you're building custom blocks.

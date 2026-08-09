<?php
/**
 * Activation / deactivation hooks.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Handles plugin activation defaults.
 *
 * @since 1.0.0
 */
class Activator {

	/**
	 * Run on plugin activation.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public static function activate(): void {
		$manager = new ModuleManager();
		$manager->register();
		$manager->seed_defaults();

		flush_rewrite_rules();
	}

	/**
	 * Run on plugin deactivation.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public static function deactivate(): void {
		flush_rewrite_rules();
	}
}

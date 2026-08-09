<?php
/**
 * Centralized plugin option storage.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Type-safe helpers and the canonical plugin option registry.
 *
 * @since 1.1.0
 */
class OptionsStore {

	const MODULES             = 'wp_superpowers_modules';
	const MODULE_SETTINGS     = 'wp_superpowers_module_settings';
	const REDIRECTS           = 'wp_superpowers_redirects';
	const NOT_FOUND_LOG       = 'wp_superpowers_404_log';
	const SNIPPETS            = 'wp_superpowers_snippets';
	const CUSTOM_POST_TYPES   = 'wp_superpowers_cpts';
	const MENU_EDITOR         = 'wp_superpowers_menu_editor';
	const MENU_ITEMS          = 'wp_superpowers_menu_items';
	const LOGIN_ATTEMPTS      = 'wp_superpowers_login_attempts';
	const FIELD_GROUPS        = 'wp_superpowers_field_groups';
	const CONTACT_FORMS       = 'wp_superpowers_contact_forms';
	const CONTACT_SUBMISSIONS = 'wp_superpowers_contact_submissions';

	/**
	 * Return every option owned by the plugin.
	 *
	 * @return array<int, string>
	 */
	public static function keys(): array {
		return array(
			self::MODULES,
			self::MODULE_SETTINGS,
			self::REDIRECTS,
			self::NOT_FOUND_LOG,
			self::SNIPPETS,
			self::CUSTOM_POST_TYPES,
			self::MENU_EDITOR,
			self::MENU_ITEMS,
			self::LOGIN_ATTEMPTS,
			self::FIELD_GROUPS,
			self::CONTACT_FORMS,
			self::CONTACT_SUBMISSIONS,
		);
	}

	/**
	 * Read an array option.
	 *
	 * @param string $key     Option key.
	 * @param array  $fallback Default value.
	 * @return array
	 */
	public static function get_array( string $key, array $fallback = array() ): array {
		$value = get_option( $key, $fallback );
		return is_array( $value ) ? $value : $fallback;
	}

	/**
	 * Persist an array option without autoloading it.
	 *
	 * @param string $key   Option key.
	 * @param array  $value Option value.
	 * @return bool
	 */
	public static function set_array( string $key, array $value ): bool {
		return update_option( $key, $value, false );
	}

	/**
	 * Append an item while retaining only the newest entries.
	 *
	 * @param string $key  Option key.
	 * @param mixed  $item Item to append.
	 * @param int    $max  Maximum entries.
	 * @return bool
	 */
	public static function append_capped( string $key, $item, int $max ): bool {
		$value   = self::get_array( $key );
		$value[] = $item;
		$value   = array_slice( $value, -max( 1, $max ) );
		return self::set_array( $key, $value );
	}
}

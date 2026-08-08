<?php
/**
 * Settings / Options API wrapper.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Thin wrapper around the WordPress Options API.
 *
 * @since 1.0.0
 */
class Settings {

	const OPTION_MODULES  = 'wp_superpowers_modules';
	const OPTION_SETTINGS = 'wp_superpowers_module_settings';

	/**
	 * Get enabled/disabled map of modules.
	 *
	 * @return array<string, bool>
	 * @since 1.0.0
	 */
	public static function get_modules_state(): array {
		$state = get_option( self::OPTION_MODULES, array() );
		return is_array( $state ) ? $state : array();
	}

	/**
	 * Persist enabled/disabled map.
	 *
	 * @param array<string, bool> $state Module state map.
	 * @return bool
	 * @since 1.0.0
	 */
	public static function set_modules_state( array $state ): bool {
		return update_option( self::OPTION_MODULES, $state, false );
	}

	/**
	 * Whether a module is enabled.
	 *
	 * @param string $module_id     Module id.
	 * @param bool   $default_value Default if not set.
	 * @return bool
	 * @since 1.0.0
	 */
	public static function is_module_enabled( string $module_id, bool $default_value = false ): bool {
		$state = self::get_modules_state();
		return array_key_exists( $module_id, $state ) ? (bool) $state[ $module_id ] : $default_value;
	}

	/**
	 * Enable or disable a module.
	 *
	 * @param string $module_id Module id.
	 * @param bool   $enabled   Enabled flag.
	 * @return bool
	 * @since 1.0.0
	 */
	public static function set_module_enabled( string $module_id, bool $enabled ): bool {
		$state               = self::get_modules_state();
		$state[ $module_id ] = $enabled;
		return self::set_modules_state( $state );
	}

	/**
	 * Get all per-module settings.
	 *
	 * @return array<string, array<string, mixed>>
	 * @since 1.0.0
	 */
	public static function get_all_module_settings(): array {
		$settings = get_option( self::OPTION_SETTINGS, array() );
		return is_array( $settings ) ? $settings : array();
	}

	/**
	 * Get settings for one module.
	 *
	 * @param string $module_id Module id.
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	public static function get_module_settings( string $module_id ): array {
		$all = self::get_all_module_settings();
		return isset( $all[ $module_id ] ) && is_array( $all[ $module_id ] ) ? $all[ $module_id ] : array();
	}

	/**
	 * Update settings for one module.
	 *
	 * @param string               $module_id Module id.
	 * @param array<string, mixed> $settings  Settings payload.
	 * @return bool
	 * @since 1.0.0
	 */
	public static function set_module_settings( string $module_id, array $settings ): bool {
		$all               = self::get_all_module_settings();
		$all[ $module_id ] = $settings;
		return update_option( self::OPTION_SETTINGS, $all, false );
	}

	/**
	 * Delete saved settings for one module (falls back to schema defaults).
	 *
	 * @param string $module_id Module id.
	 * @return bool
	 * @since 1.0.0
	 */
	public static function delete_module_settings( string $module_id ): bool {
		$all = self::get_all_module_settings();
		unset( $all[ $module_id ] );
		return update_option( self::OPTION_SETTINGS, $all, false );
	}

	/**
	 * Clear all module settings (falls back to schema defaults).
	 * Does not change enabled/disabled state.
	 *
	 * @return bool
	 * @since 1.0.0
	 */
	public static function reset_all_module_settings(): bool {
		return update_option( self::OPTION_SETTINGS, array(), false );
	}

	/**
	 * Delete all plugin options.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public static function delete_all(): void {
		delete_option( self::OPTION_MODULES );
		delete_option( self::OPTION_SETTINGS );
		delete_option( 'wp_superpowers_redirects' );
		delete_option( 'wp_superpowers_404_log' );
		delete_option( 'wp_superpowers_snippets' );
		delete_option( 'wp_superpowers_cpts' );
		delete_option( 'wp_superpowers_menu_editor' );
		delete_option( 'wp_superpowers_menu_items' );
		delete_option( 'wp_superpowers_login_attempts' );
		delete_option( 'wp_superpowers_field_groups' );
		delete_option( 'wp_superpowers_contact_forms' );
		delete_option( 'wp_superpowers_contact_submissions' );
	}
}

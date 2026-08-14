<?php
/**
 * Detect active third-party plugins for compatibility notices.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Read-only plugin detection — never defers or disables Superpowers modules.
 *
 * @since 1.1.0
 */
class PluginCompatibility {

	/**
	 * Check whether a plugin basename is active.
	 *
	 * @param string $plugin Plugin basename (e.g. wp-mail-smtp/wp_mail_smtp.php).
	 * @return bool
	 */
	public static function is_active( string $plugin ): bool {
		$active = (array) get_option( 'active_plugins', array() );
		if ( is_multisite() ) {
			$network = array_keys( (array) get_site_option( 'active_sitewide_plugins', array() ) );
			$active  = array_merge( $active, $network );
		}
		return in_array( $plugin, $active, true );
	}

	/**
	 * Return which plugins from a list are currently active.
	 *
	 * @param array<int, string> $plugins Plugin basenames.
	 * @return array<int, string>
	 */
	public static function any_active( array $plugins ): array {
		$matched = array();
		foreach ( $plugins as $plugin ) {
			if ( self::is_active( $plugin ) ) {
				$matched[] = $plugin;
			}
		}
		return $matched;
	}

	/**
	 * Build a single warning notice when any listed plugin is active.
	 *
	 * @param array<int, string> $plugins Plugin basenames.
	 * @param string             $message Notice message.
	 * @return array<int, array{type: string, message: string}>
	 */
	public static function warning_if_any( array $plugins, string $message ): array {
		if ( empty( self::any_active( $plugins ) ) ) {
			return array();
		}
		return array(
			array(
				'type'    => 'warning',
				'message' => $message,
			),
		);
	}
}

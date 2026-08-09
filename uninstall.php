<?php
/**
 * Uninstall cleanup for WP Superpowers.
 *
 * @package WP_Superpowers
 */

if ( ! defined( 'ABSPATH' ) || ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

require_once __DIR__ . '/includes/Core/OptionsStore.php';

foreach ( \WP_Superpowers\Core\OptionsStore::keys() as $wp_superpowers_option_key ) {
	delete_option( $wp_superpowers_option_key );
}

flush_rewrite_rules();

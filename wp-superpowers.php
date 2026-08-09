<?php
/**
 * Plugin Name:       WP Superpowers
 * Plugin URI:        https://github.com/BuffDave/wp-superpowers
 * Description:       You don't need another plugin. You just have to pick the right one. Modular toolkit for developers, clients, and site owners.
 * Version:           1.1.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            WP Superpowers
 * Author URI:        https://github.com/BuffDave
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       wp-superpowers
 * Domain Path:       /languages
 *
 * @package WP_Superpowers
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WP_SUPERPOWERS_VERSION', '1.1.0' );
define( 'WP_SUPERPOWERS_FILE', __FILE__ );
define( 'WP_SUPERPOWERS_PATH', plugin_dir_path( __FILE__ ) );
define( 'WP_SUPERPOWERS_URL', plugin_dir_url( __FILE__ ) );
define( 'WP_SUPERPOWERS_BASENAME', plugin_basename( __FILE__ ) );

$wp_superpowers_autoload = WP_SUPERPOWERS_PATH . 'vendor/autoload.php';
if ( file_exists( $wp_superpowers_autoload ) ) {
	require_once $wp_superpowers_autoload;
} else {
	spl_autoload_register(
		static function ( $class_name ) {
			$prefix = 'WP_Superpowers\\';
			if ( 0 !== strpos( $class_name, $prefix ) ) {
				return;
			}
			$relative = substr( $class_name, strlen( $prefix ) );
			$file     = WP_SUPERPOWERS_PATH . 'includes/' . str_replace( '\\', '/', $relative ) . '.php';
			if ( file_exists( $file ) ) {
				require_once $file;
			}
		}
	);
}

register_activation_hook( __FILE__, array( 'WP_Superpowers\\Core\\Activator', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'WP_Superpowers\\Core\\Activator', 'deactivate' ) );

add_action(
	'plugins_loaded',
	static function () {
		WP_Superpowers\Core\Plugin::instance()->boot();
	}
);

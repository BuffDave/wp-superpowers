<?php
/**
 * Disable XML-RPC module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Security\DisableXmlRpc;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Completely disable XML-RPC.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'disable-xmlrpc';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Disable XML-RPC', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Turn off XML-RPC to block brute-force and pingback amplification attacks.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'security';
	}

	/**
	 * {@inheritdoc}
	 */
	public function default_enabled(): bool {
		return false;
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_filter( 'xmlrpc_enabled', '__return_false' );
		add_filter( 'wp_headers', array( $this, 'remove_pingback_header' ) );
		add_filter( 'xmlrpc_methods', array( $this, 'disable_methods' ) );
		remove_action( 'wp_head', 'rsd_link' );
	}

	/**
	 * Strip X-Pingback header.
	 *
	 * @param array<string, string> $headers Headers.
	 * @return array<string, string>
	 * @since 1.0.0
	 */
	public function remove_pingback_header( array $headers ): array {
		unset( $headers['X-Pingback'] );
		return $headers;
	}

	/**
	 * Empty XML-RPC methods.
	 *
	 * @param array<string, callable> $methods Methods.
	 * @return array<string, callable>
	 * @since 1.0.0
	 */
	public function disable_methods( $methods ): array { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		return array();
	}
}

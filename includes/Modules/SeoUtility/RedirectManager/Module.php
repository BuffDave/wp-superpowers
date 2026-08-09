<?php
/**
 * Redirect Manager module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\SeoUtility\RedirectManager;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Core\OptionsStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Handle 301/302 redirects from a simple table.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'redirect-manager';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Redirect Manager', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Create and manage 301/302 redirects without another SEO plugin.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'seo-utility';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'template_redirect', array( $this, 'maybe_redirect' ), 0 );
	}

	/**
	 * Perform redirect if the current path matches.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function maybe_redirect(): void {
		if ( is_admin() ) {
			return;
		}

		$redirects = OptionsStore::get_array( OptionsStore::REDIRECTS );
		if ( empty( $redirects ) ) {
			return;
		}

		$request_uri = isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$path        = (string) wp_parse_url( $request_uri, PHP_URL_PATH );
		$path        = untrailingslashit( '' !== $path ? $path : '/' );
		if ( '' === $path ) {
			$path = '/';
		}

		foreach ( $redirects as $row ) {
			$from = untrailingslashit( (string) wp_parse_url( $row['from'] ?? '', PHP_URL_PATH ) );
			if ( '' === $from ) {
				$from = '/';
			}
			if ( $from === $path ) {
				$to     = $row['to'] ?? home_url( '/' );
				$status = in_array( (int) ( $row['status'] ?? 301 ), array( 301, 302, 307, 308 ), true ) ? (int) $row['status'] : 301;
				wp_safe_redirect( $to, $status );
				exit;
			}
		}
	}
}

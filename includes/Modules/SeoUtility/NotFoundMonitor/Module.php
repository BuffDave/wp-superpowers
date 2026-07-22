<?php
/**
 * 404 Monitor module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\SeoUtility\NotFoundMonitor;

use WP_Superpowers\Core\AbstractModule;

defined( 'ABSPATH' ) || exit;

/**
 * Log 404 hits for review in the dashboard.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	const OPTION = 'wp_superpowers_404_log';
	const MAX    = 200;

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return '404-monitor';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( '404 Monitor', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Log 404 Not Found requests with hit counts so you can fix broken links.', 'wp-superpowers' );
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
		add_action( 'template_redirect', array( $this, 'log_404' ) );
	}

	/**
	 * Record a 404 hit.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function log_404(): void {
		if ( ! is_404() ) {
			return;
		}

		$uri = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
		if ( '' === $uri ) {
			return;
		}

		$log = get_option( self::OPTION, array() );
		if ( ! is_array( $log ) ) {
			$log = array();
		}

		$found = false;
		foreach ( $log as &$entry ) {
			if ( ( $entry['url'] ?? '' ) === $uri ) {
				$entry['count']      = (int) ( $entry['count'] ?? 0 ) + 1;
				$entry['last_seen']  = gmdate( 'c' );
				$found               = true;
				break;
			}
		}
		unset( $entry );

		if ( ! $found ) {
			array_unshift(
				$log,
				array(
					'url'       => $uri,
					'count'     => 1,
					'last_seen' => gmdate( 'c' ),
					'referer'   => isset( $_SERVER['HTTP_REFERER'] ) ? esc_url_raw( wp_unslash( $_SERVER['HTTP_REFERER'] ) ) : '',
				)
			);
		}

		usort(
			$log,
			static function ( $a, $b ) {
				return (int) ( $b['count'] ?? 0 ) <=> (int) ( $a['count'] ?? 0 );
			}
		);

		$log = array_slice( $log, 0, self::MAX );
		update_option( self::OPTION, $log, false );
	}
}

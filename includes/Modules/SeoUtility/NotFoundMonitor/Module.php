<?php
/**
 * 404 Monitor module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\SeoUtility\NotFoundMonitor;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Core\OptionsStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Log 404 hits for review in the dashboard.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	const OPTION = OptionsStore::NOT_FOUND_LOG;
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
	public function default_enabled(): bool {
		return true;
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

		$dedupe_key = 'wp_superpowers_404_recent_' . md5( $uri );
		if ( get_transient( $dedupe_key ) ) {
			return;
		}
		set_transient( $dedupe_key, 1, MINUTE_IN_SECONDS );

		$log = OptionsStore::get_array( self::OPTION );

		$found = false;
		foreach ( $log as &$entry ) {
			if ( ( $entry['url'] ?? '' ) === $uri ) {
				$entry['count']     = (int) ( $entry['count'] ?? 0 ) + 1;
				$entry['last_seen'] = gmdate( 'c' );
				$found              = true;
				break;
			}
		}
		unset( $entry );

		if ( ! $found ) {
			OptionsStore::append_capped(
				self::OPTION,
				array(
					'url'       => $uri,
					'count'     => 1,
					'last_seen' => gmdate( 'c' ),
					'referer'   => isset( $_SERVER['HTTP_REFERER'] ) ? esc_url_raw( wp_unslash( $_SERVER['HTTP_REFERER'] ) ) : '',
				),
				self::MAX
			);
			return;
		}

		usort(
			$log,
			static function ( $a, $b ) {
				return (int) ( $b['count'] ?? 0 ) <=> (int) ( $a['count'] ?? 0 );
			}
		);

		OptionsStore::set_array( self::OPTION, array_slice( $log, 0, self::MAX ) );
	}
}

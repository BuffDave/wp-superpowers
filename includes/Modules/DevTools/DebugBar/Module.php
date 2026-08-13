<?php
/**
 * Debug Bar module — query/time/memory in the admin bar.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\DevTools\DebugBar;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Shows performance stats in the WordPress admin bar.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'debug-bar';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Debug Bar', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Show query count, page generation time, and memory usage in the admin bar.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'dev-tools';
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
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		add_action( 'admin_bar_menu', array( $this, 'add_node' ), 999 );
		add_action( 'wp_head', array( $this, 'styles' ) );
		add_action( 'admin_head', array( $this, 'styles' ) );
	}

	/**
	 * Add admin bar node with stats.
	 *
	 * @param \WP_Admin_Bar $wp_admin_bar Admin bar.
	 * @return void
	 * @since 1.0.0
	 */
	public function add_node( $wp_admin_bar ): void {
		global $wpdb;

		$queries = isset( $wpdb->num_queries ) ? (int) $wpdb->num_queries : 0;
		$time    = timer_stop( 0, 3 );
		$memory  = size_format( memory_get_peak_usage( true ) );

		$wp_admin_bar->add_node(
			array(
				'id'    => 'wp-superpowers-debug',
				'title' => sprintf(
					/* translators: 1: queries, 2: seconds, 3: memory */
					__( '⚡ %1$dQ / %2$ss / %3$s', 'wp-superpowers' ),
					$queries,
					$time,
					$memory
				),
				'href'  => admin_url( 'admin.php?page=wp-superpowers' ),
				'meta'  => array(
					'title' => __( 'WP Superpowers Debug Bar', 'wp-superpowers' ),
				),
			)
		);
	}

	/**
	 * Inline styles for the debug node.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function styles(): void {
		echo '<style>#wp-admin-bar-wp-superpowers-debug > .ab-item{font-family:monospace!important;font-size:12px!important}</style>';
	}
}

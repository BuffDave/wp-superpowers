<?php
/**
 * Developer and maintenance REST actions.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin\Rest;

use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use WP_Superpowers\Core\OptionsStore;
use WP_Superpowers\Core\Settings;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * REST routes for developer and maintenance tools.
 *
 * @since 1.1.0
 */
class DevToolsController extends AbstractActionController {

	/**
	 * {@inheritdoc}
	 */
	protected function routes(): array {
		return array(
			array(
				'path'     => '/actions/database-cleanup',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'run_database_cleanup',
				'module'   => 'database-cleanup',
			),
			array(
				'path'     => '/actions/error-log',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_error_log',
				'module'   => 'error-log-viewer',
			),
			array(
				'path'     => '/actions/rest-routes',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_rest_routes',
				'module'   => 'rest-api-inspector',
			),
		);
	}
	/**
	 * Run database cleanup action.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function run_database_cleanup( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		global $wpdb;

		$settings = Settings::get_module_settings( 'database-cleanup' );
		$defaults = array(
			'revisions'       => true,
			'trashed'         => true,
			'spam'            => true,
			'orphaned_meta'   => true,
			'transient_scope' => 'expired',
		);
		$settings = array_merge( $defaults, $settings );

		$revisions     = 0;
		$trashed       = 0;
		$spam          = 0;
		$transients    = 0;
		$orphaned_meta = 0;

		if ( ! empty( $settings['revisions'] ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
			$revisions = (int) $wpdb->query( "DELETE FROM {$wpdb->posts} WHERE post_type = 'revision'" );
		}
		if ( ! empty( $settings['trashed'] ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
			$trashed = (int) $wpdb->query( "DELETE FROM {$wpdb->posts} WHERE post_status = 'trash'" );
		}
		if ( ! empty( $settings['spam'] ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
			$spam = (int) $wpdb->query( "DELETE FROM {$wpdb->comments} WHERE comment_approved = 'spam'" );
		}
		if ( 'all' === ( $settings['transient_scope'] ?? 'expired' ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
			$transients = (int) $wpdb->query(
				"DELETE FROM {$wpdb->options} WHERE option_name LIKE '\\_transient\\_%' OR option_name LIKE '\\_site\\_transient\\_%'"
			);
		} else {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- count expired transients before cleanup.
			$transients = (int) $wpdb->get_var(
				"SELECT COUNT(*) FROM {$wpdb->options} WHERE option_name LIKE '\\_transient\\_timeout\\_%' AND option_value < UNIX_TIMESTAMP()"
			);
			if ( function_exists( 'delete_expired_transients' ) ) {
				delete_expired_transients( true );
			}
		}
		if ( ! empty( $settings['orphaned_meta'] ) ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
			$orphaned_meta = (int) $wpdb->query(
				"DELETE pm FROM {$wpdb->postmeta} pm LEFT JOIN {$wpdb->posts} p ON p.ID = pm.post_id WHERE p.ID IS NULL"
			);
		}

		return new WP_REST_Response(
			array(
				'revisions'     => $revisions,
				'trashed'       => $trashed,
				'spam'          => $spam,
				'transients'    => $transients,
				'orphaned_meta' => $orphaned_meta,
			),
			200
		);
	}

	/**
	 * Read PHP error log tail.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_error_log( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$path  = ini_get( 'error_log' );
		$lines = array();

		if ( ( ! $path || ! is_readable( $path ) ) && defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
			if ( is_string( WP_DEBUG_LOG ) && WP_DEBUG_LOG ) {
				$path = WP_DEBUG_LOG;
			} else {
				$path = WP_CONTENT_DIR . '/debug.log';
			}
		}

		if ( $path && is_readable( $path ) ) {
			$content = @file( $path ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
			if ( is_array( $content ) ) {
				$lines = array_slice( $content, -200 );
				$lines = array_map( 'rtrim', $lines );
			}
		}

		return new WP_REST_Response(
			array(
				'path'  => $path ? $path : '',
				'lines' => $lines,
			),
			200
		);
	}

	/**
	 * List registered REST routes.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_rest_routes( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$server = rest_get_server();
		$routes = $server->get_routes();
		$out    = array();

		foreach ( $routes as $route => $handlers ) {
			$methods = array();
			foreach ( $handlers as $handler ) {
				if ( isset( $handler['methods'] ) ) {
					if ( is_array( $handler['methods'] ) ) {
						$methods = array_merge( $methods, array_keys( $handler['methods'] ) );
					} else {
						$methods[] = $handler['methods'];
					}
				}
			}
			$out[] = array(
				'route'   => $route,
				'methods' => array_values( array_unique( $methods ) ),
			);
		}

		return new WP_REST_Response( array( 'routes' => $out ), 200 );
	}
}

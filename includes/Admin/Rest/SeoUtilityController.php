<?php
/**
 * SEO and backup REST actions.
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
 * REST routes for SEO and backup utilities.
 *
 * @since 1.1.0
 */
class SeoUtilityController extends AbstractActionController {

	/**
	 * {@inheritdoc}
	 */
	protected function routes(): array {
		return array(
			array(
				'path'     => '/actions/redirects',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_redirects',
				'module'   => 'redirect-manager',
			),
			array(
				'path'     => '/actions/redirects',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'save_redirects',
				'module'   => 'redirect-manager',
			),
			array(
				'path'     => '/actions/404-log',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_404_log',
				'module'   => '404-monitor',
			),
			array(
				'path'     => '/actions/404-log',
				'methods'  => WP_REST_Server::DELETABLE,
				'callback' => 'clear_404_log',
				'module'   => '404-monitor',
			),
			array(
				'path'     => '/actions/404-to-redirect',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'create_404_redirect',
				'module'   => '404-monitor',
			),
			array(
				'path'     => '/actions/backup-export',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_backup_export',
				'module'   => 'backup-export',
			),
			array(
				'path'     => '/actions/backup-export',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'import_backup',
				'module'   => 'backup-export',
			),
		);
	}
	/**
	 * Get redirects.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_redirects( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		return new WP_REST_Response( array( 'redirects' => OptionsStore::get_array( OptionsStore::REDIRECTS ) ), 200 );
	}

	/**
	 * Save redirects.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_redirects( $request ) {
		$raw       = $request->get_param( 'redirects' );
		$redirects = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $row ) {
				if ( empty( $row['from'] ) || empty( $row['to'] ) ) {
					continue;
				}
				$redirects[] = array(
					'from'   => esc_url_raw( $row['from'] ),
					'to'     => esc_url_raw( $row['to'] ),
					'status' => in_array( (int) ( $row['status'] ?? 301 ), array( 301, 302, 307, 308 ), true ) ? (int) $row['status'] : 301,
				);
			}
		}
		OptionsStore::set_array( OptionsStore::REDIRECTS, $redirects );
		return new WP_REST_Response( array( 'redirects' => $redirects ), 200 );
	}

	/**
	 * Get 404 log.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_404_log( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		return new WP_REST_Response( array( 'log' => OptionsStore::get_array( OptionsStore::NOT_FOUND_LOG ) ), 200 );
	}

	/**
	 * Clear 404 log.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function clear_404_log( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		OptionsStore::set_array( OptionsStore::NOT_FOUND_LOG, array() );
		return new WP_REST_Response( array( 'log' => array() ), 200 );
	}

	/**
	 * Create a redirect rule from a logged 404 URL.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public function create_404_redirect( $request ) {
		$redirect_module = $this->modules->get( 'redirect-manager' );
		if (
			! $redirect_module
			|| ! Settings::is_module_enabled( 'redirect-manager', $redirect_module->default_enabled() )
		) {
			return new WP_Error( 'redirect_disabled', __( 'Enable Redirect Manager to create redirects from 404s.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		$from = sanitize_text_field( (string) $request->get_param( 'from' ) );
		$to   = esc_url_raw( (string) $request->get_param( 'to' ) );
		if ( ! $from || ! $to ) {
			return new WP_Error( 'invalid', __( 'Both source path and destination URL are required.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		$path = (string) wp_parse_url( $from, PHP_URL_PATH );
		if ( ! $path ) {
			$path = '/' . ltrim( $from, '/' );
		}
		$from_url = home_url( untrailingslashit( $path ) === '' ? '/' : untrailingslashit( $path ) );

		$redirects   = OptionsStore::get_array( OptionsStore::REDIRECTS );
		$redirects[] = array(
			'from'   => $from_url,
			'to'     => $to,
			'status' => 301,
		);
		OptionsStore::set_array( OptionsStore::REDIRECTS, $redirects );

		return new WP_REST_Response( array( 'redirects' => $redirects ), 200 );
	}

	/**
	 * Export content + settings.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_backup_export( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$posts        = get_posts(
			array(
				'post_type'      => array( 'post', 'page' ),
				'post_status'    => array( 'publish', 'draft', 'private', 'future' ),
				'posts_per_page' => 500, // phpcs:ignore WordPress.WP.PostsPerPage -- full content backup/export intentionally exceeds the default guidance cap.
			)
		);
		$export_posts = array();
		foreach ( $posts as $post ) {
			$export_posts[] = array(
				'post_title'   => $post->post_title,
				'post_content' => $post->post_content,
				'post_excerpt' => $post->post_excerpt,
				'post_status'  => $post->post_status,
				'post_type'    => $post->post_type,
				'post_name'    => $post->post_name,
				'meta'         => get_post_meta( $post->ID ),
			);
		}

		global $wpdb;
		$options  = $wpdb->get_results( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			"SELECT option_name, option_value FROM {$wpdb->options} WHERE option_name LIKE 'wp\\_superpowers\\_%'",
			ARRAY_A
		);
		$settings = array();
		if ( is_array( $options ) ) {
			foreach ( $options as $row ) {
				$value = maybe_unserialize( $row['option_value'] );
				if (
					OptionsStore::MODULE_SETTINGS === $row['option_name']
					&& is_array( $value )
					&& isset( $value['smtp-mailer'] )
					&& is_array( $value['smtp-mailer'] )
				) {
					unset( $value['smtp-mailer']['password'] );
				}
				$settings[ $row['option_name'] ] = $value;
			}
		}

		return new WP_REST_Response(
			array(
				'version'  => WP_SUPERPOWERS_VERSION,
				'exported' => gmdate( 'c' ),
				'posts'    => $export_posts,
				'settings' => $settings,
			),
			200
		);
	}

	/**
	 * Import content + settings JSON.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function import_backup( $request ) {
		$payload = $request->get_param( 'payload' );
		if ( ! is_array( $payload ) ) {
			return new WP_Error( 'invalid', __( 'Invalid import payload.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		$imported_posts = 0;
		if ( ! empty( $payload['posts'] ) && is_array( $payload['posts'] ) ) {
			foreach ( $payload['posts'] as $row ) {
				$id = wp_insert_post(
					array(
						'post_title'   => sanitize_text_field( $row['post_title'] ?? '' ),
						'post_content' => wp_kses_post( $row['post_content'] ?? '' ),
						'post_excerpt' => sanitize_textarea_field( $row['post_excerpt'] ?? '' ),
						'post_status'  => sanitize_key( $row['post_status'] ?? 'draft' ),
						'post_type'    => sanitize_key( $row['post_type'] ?? 'post' ),
						'post_name'    => sanitize_title( $row['post_name'] ?? '' ),
					),
					true
				);
				if ( is_wp_error( $id ) ) {
					continue;
				}
				if ( ! empty( $row['meta'] ) && is_array( $row['meta'] ) ) {
					foreach ( $row['meta'] as $key => $values ) {
						$key = sanitize_key( $key );
						if ( ! $key || '_edit_lock' === $key ) {
							continue;
						}
						foreach ( (array) $values as $value ) {
							add_post_meta( $id, $key, $value );
						}
					}
				}
				++$imported_posts;
			}
		}

		$imported_settings = 0;
		if ( ! empty( $payload['settings'] ) && is_array( $payload['settings'] ) ) {
			foreach ( $payload['settings'] as $name => $value ) {
				$name = sanitize_key( $name );
				if ( 0 !== strpos( $name, 'wp_superpowers_' ) ) {
					continue;
				}
				update_option( $name, $value, false );
				++$imported_settings;
			}
		}

		return new WP_REST_Response(
			array(
				'imported_posts'    => $imported_posts,
				'imported_settings' => $imported_settings,
			),
			200
		);
	}
}

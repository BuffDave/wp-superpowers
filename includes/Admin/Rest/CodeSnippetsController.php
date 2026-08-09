<?php
/**
 * Code snippets REST actions.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin\Rest;

use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use WP_Superpowers\Core\OptionsStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * REST routes for code snippets.
 *
 * @since 1.1.0
 */
class CodeSnippetsController extends AbstractActionController {

	/**
	 * {@inheritdoc}
	 */
	protected function routes(): array {
		return array(
			array(
				'path'     => '/actions/snippets',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_snippets',
				'module'   => 'code-snippets',
			),
			array(
				'path'     => '/actions/snippets',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'save_snippets',
				'module'   => 'code-snippets',
			),
		);
	}
	/**
	 * Get code snippets.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_snippets( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		return new WP_REST_Response( array( 'snippets' => OptionsStore::get_array( OptionsStore::SNIPPETS ) ), 200 );
	}

	/**
	 * Save code snippets.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_snippets( $request ) {
		$raw      = $request->get_param( 'snippets' );
		$snippets = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $row ) {
				$snippets[] = array(
					'id'     => sanitize_key( $row['id'] ?? wp_generate_uuid4() ),
					'title'  => sanitize_text_field( $row['title'] ?? '' ),
					'code'   => (string) ( $row['code'] ?? '' ),
					'type'   => in_array( $row['type'] ?? 'php', array( 'php', 'css', 'js' ), true ) ? $row['type'] : 'php',
					'active' => ! empty( $row['active'] ),
					'run'    => in_array( $row['run'] ?? 'everywhere', array( 'everywhere', 'frontend', 'admin' ), true ) ? $row['run'] : 'everywhere',
				);
			}
		}
		OptionsStore::set_array( OptionsStore::SNIPPETS, $snippets );
		return new WP_REST_Response( array( 'snippets' => $snippets ), 200 );
	}
}

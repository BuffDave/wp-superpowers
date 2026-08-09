<?php
/**
 * Admin UX REST actions.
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
 * REST routes for admin UX configuration.
 *
 * @since 1.1.0
 */
class AdminUxController extends AbstractActionController {

	/**
	 * {@inheritdoc}
	 */
	protected function routes(): array {
		return array(
			array(
				'path'     => '/actions/menu-editor',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_menu_editor',
				'module'   => 'menu-editor',
			),
			array(
				'path'     => '/actions/menu-editor',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'save_menu_editor',
				'module'   => 'menu-editor',
			),
		);
	}
	/**
	 * Get menu editor config.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_menu_editor( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$config = OptionsStore::get_array( OptionsStore::MENU_EDITOR );
		$items  = OptionsStore::get_array( OptionsStore::MENU_ITEMS );
		return new WP_REST_Response(
			array(
				'config' => $config,
				'items'  => $items,
			),
			200
		);
	}

	/**
	 * Save menu editor config.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_menu_editor( $request ) {
		$raw    = $request->get_param( 'config' );
		$config = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $role => $hidden ) {
				$role_key            = sanitize_key( $role );
				$config[ $role_key ] = is_array( $hidden ) ? array_map( 'sanitize_text_field', $hidden ) : array();
			}
		}
		OptionsStore::set_array( OptionsStore::MENU_EDITOR, $config );
		return new WP_REST_Response( array( 'config' => $config ), 200 );
	}
}

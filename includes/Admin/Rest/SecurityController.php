<?php
/**
 * Security REST actions.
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
 * REST routes for role management.
 *
 * @since 1.1.0
 */
class SecurityController extends AbstractActionController {

	/**
	 * {@inheritdoc}
	 */
	protected function routes(): array {
		return array(
			array(
				'path'     => '/actions/roles',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_roles',
				'module'   => 'role-editor',
			),
			array(
				'path'     => '/actions/roles',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'save_roles',
				'module'   => 'role-editor',
			),
		);
	}
	/**
	 * Get roles and capabilities.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_roles( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		global $wp_roles;
		if ( ! isset( $wp_roles ) ) {
			$wp_roles = wp_roles(); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
		}
		$roles    = array();
		$all_caps = array();
		foreach ( $wp_roles->roles as $slug => $role ) {
			$caps    = array_keys( array_filter( $role['capabilities'] ?? array() ) );
			$roles[] = array(
				'slug'         => $slug,
				'name'         => $role['name'],
				'capabilities' => $caps,
			);
			foreach ( $caps as $cap ) {
				$all_caps[ $cap ] = true;
			}
		}
		$cap_list = array_keys( $all_caps );
		sort( $cap_list );
		return new WP_REST_Response(
			array(
				'roles'        => $roles,
				'capabilities' => $cap_list,
			),
			200
		);
	}

	/**
	 * Update roles / capabilities.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function save_roles( $request ) {
		$action = sanitize_key( (string) $request->get_param( 'action' ) );

		if ( 'add_role' === $action ) {
			$slug = sanitize_key( (string) $request->get_param( 'slug' ) );
			$name = sanitize_text_field( (string) $request->get_param( 'name' ) );
			if ( ! $slug || ! $name ) {
				return new WP_Error( 'invalid', __( 'Role slug and name required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			if ( get_role( $slug ) ) {
				return new WP_Error( 'exists', __( 'Role already exists.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			add_role( $slug, $name, array( 'read' => true ) );
		} elseif ( 'remove_role' === $action ) {
			$slug      = sanitize_key( (string) $request->get_param( 'slug' ) );
			$protected = array( 'administrator', 'editor', 'author', 'contributor', 'subscriber' );
			if ( in_array( $slug, $protected, true ) ) {
				return new WP_Error( 'protected', __( 'Cannot remove core roles.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			remove_role( $slug );
		} elseif ( 'set_caps' === $action ) {
			$slug = sanitize_key( (string) $request->get_param( 'slug' ) );
			$caps = $request->get_param( 'capabilities' );
			$role = get_role( $slug );
			if ( ! $role ) {
				return new WP_Error( 'not_found', __( 'Role not found.', 'wp-superpowers' ), array( 'status' => 404 ) );
			}
			$caps = is_array( $caps ) ? array_map( 'sanitize_key', $caps ) : array();
			if ( 'administrator' === $slug && ! in_array( 'manage_options', $caps, true ) ) {
				return new WP_Error(
					'protected',
					__( 'Cannot remove manage_options from the administrator role.', 'wp-superpowers' ),
					array( 'status' => 400 )
				);
			}
			foreach ( array_keys( $role->capabilities ) as $existing ) {
				$role->remove_cap( $existing );
			}
			foreach ( $caps as $cap ) {
				$role->add_cap( $cap );
			}
			// Always keep read for non-empty roles.
			if ( ! empty( $caps ) ) {
				$role->add_cap( 'read' );
			}
		}

		return $this->get_roles( $request );
	}
}

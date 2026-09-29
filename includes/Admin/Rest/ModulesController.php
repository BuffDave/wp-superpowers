<?php
/**
 * REST controller for modules.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin\Rest;

use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use WP_Superpowers\Core\ModuleManager;
use WP_Superpowers\Core\Settings;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * CRUD-ish endpoints for listing and toggling modules.
 *
 * @since 1.0.0
 */
class ModulesController extends AbstractRestController {

	/**
	 * Register routes.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register_routes(): void {
		$this->rest_base = 'modules';
		register_rest_route(
			$this->namespace,
			'/' . $this->rest_base,
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_items' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/' . $this->rest_base . '/(?P<id>[a-z0-9\-]+)',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_item' ),
					'permission_callback' => array( $this, 'permissions_check' ),
					'args'                => array(
						'id' => array(
							'type'              => 'string',
							'sanitize_callback' => 'sanitize_key',
							'required'          => true,
						),
					),
				),
				array(
					'methods'             => WP_REST_Server::EDITABLE,
					'callback'            => array( $this, 'update_item' ),
					'permission_callback' => array( $this, 'permissions_check' ),
					'args'                => array(
						'id'       => array(
							'type'              => 'string',
							'sanitize_callback' => 'sanitize_key',
							'required'          => true,
						),
						'enabled'  => array(
							'type' => 'boolean',
						),
						'settings' => array(
							'type' => 'object',
						),
					),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/' . $this->rest_base . '/(?P<id>[a-z0-9\-]+)/reset',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'reset_item_settings' ),
					'permission_callback' => array( $this, 'permissions_check' ),
					'args'                => array(
						'id' => array(
							'type'              => 'string',
							'sanitize_callback' => 'sanitize_key',
							'required'          => true,
						),
					),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/reset-settings',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'reset_all_settings' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);
	}

	/**
	 * List all modules.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_items( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		return new WP_REST_Response(
			array(
				'modules'    => $this->modules->to_rest_collection(),
				'categories' => ModuleManager::categories(),
			),
			200
		);
	}

	/**
	 * Get one module.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function get_item( $request ) {
		$module = $this->modules->get( $request['id'] );
		if ( ! $module ) {
			return new WP_Error( 'not_found', __( 'Module not found.', 'wp-superpowers' ), array( 'status' => 404 ) );
		}
		return new WP_REST_Response( $this->modules->to_rest_item( $module ), 200 );
	}

	/**
	 * Toggle enablement and/or update settings.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function update_item( $request ) {
		$module = $this->modules->get( $request['id'] );
		if ( ! $module ) {
			return new WP_Error( 'not_found', __( 'Module not found.', 'wp-superpowers' ), array( 'status' => 404 ) );
		}

		if ( null !== $request->get_param( 'enabled' ) ) {
			Settings::set_module_enabled( $module->id(), (bool) $request['enabled'] );
		}

		if ( null !== $request->get_param( 'settings' ) && is_array( $request['settings'] ) ) {
			$schema    = $module->settings_schema();
			$sanitized = array();
			foreach ( $request['settings'] as $key => $value ) {
				if ( ! isset( $schema[ $key ] ) ) {
					continue;
				}
				$type = $schema[ $key ]['type'] ?? 'string';
				switch ( $type ) {
					case 'boolean':
						$sanitized[ $key ] = (bool) $value;
						break;
					case 'integer':
					case 'page':
						$sanitized[ $key ] = absint( $value );
						break;
					case 'url':
						$sanitized[ $key ] = esc_url_raw( (string) $value );
						break;
					case 'array':
						$sanitized[ $key ] = is_array( $value ) ? array_map( 'sanitize_text_field', $value ) : array();
						break;
					default:
						$sanitized[ $key ] = sanitize_text_field( (string) $value );
				}

				if ( ! empty( $schema[ $key ]['options'] ) && is_array( $schema[ $key ]['options'] ) ) {
					$options = $schema[ $key ]['options'];
					$allowed = array_keys( $options ) !== range( 0, count( $options ) - 1 )
						? array_keys( $options )
						: array_values( $options );
					if ( ! in_array( $sanitized[ $key ], $allowed, true ) ) {
						$sanitized[ $key ] = $schema[ $key ]['default'] ?? '';
					}
				}
			}
			$existing = Settings::get_module_settings( $module->id() );
			Settings::set_module_settings( $module->id(), array_merge( $existing, $sanitized ) );
		}

		if (
			null !== $request->get_param( 'enabled' )
			|| null !== $request->get_param( 'settings' )
		) {
			if ( in_array( $module->id(), array( 'custom-login-url', 'xml-sitemap' ), true ) ) {
				flush_rewrite_rules( false );
			}
		}

		return new WP_REST_Response( $this->modules->to_rest_item( $module ), 200 );
	}

	/**
	 * Reset one module's settings to schema defaults.
	 * Leaves enabled/disabled state untouched.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function reset_item_settings( $request ) {
		$module = $this->modules->get( $request['id'] );
		if ( ! $module ) {
			return new WP_Error( 'not_found', __( 'Module not found.', 'wp-superpowers' ), array( 'status' => 404 ) );
		}

		Settings::delete_module_settings( $module->id() );

		return new WP_REST_Response( $this->modules->to_rest_item( $module ), 200 );
	}

	/**
	 * Reset all module settings to schema defaults.
	 * Leaves enabled/disabled state untouched.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function reset_all_settings( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		Settings::reset_all_module_settings();

		return new WP_REST_Response(
			array(
				'modules'    => $this->modules->to_rest_collection(),
				'categories' => ModuleManager::categories(),
			),
			200
		);
	}
}

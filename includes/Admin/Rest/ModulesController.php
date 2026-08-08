<?php
/**
 * REST controller for modules.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin\Rest;

use WP_Error;
use WP_REST_Controller;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use WP_Superpowers\Core\ModuleManager;
use WP_Superpowers\Core\Settings;

defined( 'ABSPATH' ) || exit;

/**
 * CRUD-ish endpoints for listing and toggling modules.
 *
 * @since 1.0.0
 */
class ModulesController extends WP_REST_Controller {

	/**
	 * Module manager.
	 *
	 * @var ModuleManager
	 */
	private $modules;

	/**
	 * Constructor.
	 *
	 * @param ModuleManager $modules Module manager.
	 * @since 1.0.0
	 */
	public function __construct( ModuleManager $modules ) {
		$this->namespace = 'wp-superpowers/v1';
		$this->rest_base = 'modules';
		$this->modules   = $modules;
	}

	/**
	 * Register routes.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register_routes(): void {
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

		register_rest_route(
			$this->namespace,
			'/actions/database-cleanup',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'run_database_cleanup' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/error-log',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_error_log' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/rest-routes',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_rest_routes' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/redirects',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_redirects' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_redirects' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/404-log',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_404_log' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( $this, 'clear_404_log' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/snippets',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_snippets' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_snippets' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/cpts',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_cpts' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_cpts' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/menu-editor',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_menu_editor' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_menu_editor' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/media-folders',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_media_folders' ),
					'permission_callback' => array( $this, 'media_permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_media_folders' ),
					'permission_callback' => array( $this, 'media_permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/media-folders/assign',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'assign_media_folders' ),
					'permission_callback' => array( $this, 'media_permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/media-file',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_media_file' ),
					'permission_callback' => array( $this, 'media_permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/media-alt-text',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_media_alt_text' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_media_alt_text' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/media-unused',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_media_unused' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( $this, 'delete_media_unused' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/field-groups',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_field_groups' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_field_groups' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/smtp-test',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'send_smtp_test' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/contact-forms',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_contact_forms' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_contact_forms' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/contact-submissions',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_contact_submissions' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( $this, 'clear_contact_submissions' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/roles',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_roles' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'save_roles' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);

		register_rest_route(
			$this->namespace,
			'/actions/backup-export',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_backup_export' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'import_backup' ),
					'permission_callback' => array( $this, 'permissions_check' ),
				),
			)
		);
	}

	/**
	 * Capability check.
	 *
	 * @return bool
	 * @since 1.0.0
	 */
	public function permissions_check(): bool {
		return current_user_can( 'manage_options' );
	}

	/**
	 * Capability check for media library folder actions.
	 *
	 * @return bool
	 * @since 1.0.0
	 */
	public function media_permissions_check(): bool {
		return current_user_can( 'upload_files' );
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
						$sanitized[ $key ] = (int) $value;
						break;
					case 'array':
						$sanitized[ $key ] = is_array( $value ) ? array_map( 'sanitize_text_field', $value ) : array();
						break;
					default:
						$sanitized[ $key ] = sanitize_text_field( (string) $value );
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

	/**
	 * Run database cleanup action.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function run_database_cleanup( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
		$revisions = (int) $wpdb->query( "DELETE FROM {$wpdb->posts} WHERE post_type = 'revision'" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
		$trashed = (int) $wpdb->query( "DELETE FROM {$wpdb->posts} WHERE post_status = 'trash'" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
		$spam = (int) $wpdb->query( "DELETE FROM {$wpdb->comments} WHERE comment_approved = 'spam'" );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
		$transients = (int) $wpdb->query(
			"DELETE FROM {$wpdb->options} WHERE option_name LIKE '\\_transient\\_%' OR option_name LIKE '\\_site\\_transient\\_%'"
		);
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off bulk cleanup action gated by manage_options, not a cacheable read.
		$orphaned_meta = (int) $wpdb->query(
			"DELETE pm FROM {$wpdb->postmeta} pm LEFT JOIN {$wpdb->posts} p ON p.ID = pm.post_id WHERE p.ID IS NULL"
		);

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

	/**
	 * Get redirects.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_redirects( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$redirects = get_option( 'wp_superpowers_redirects', array() );
		return new WP_REST_Response( array( 'redirects' => is_array( $redirects ) ? $redirects : array() ), 200 );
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
		update_option( 'wp_superpowers_redirects', $redirects, false );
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
		$log = get_option( 'wp_superpowers_404_log', array() );
		return new WP_REST_Response( array( 'log' => is_array( $log ) ? $log : array() ), 200 );
	}

	/**
	 * Clear 404 log.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function clear_404_log( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		update_option( 'wp_superpowers_404_log', array(), false );
		return new WP_REST_Response( array( 'log' => array() ), 200 );
	}

	/**
	 * Get code snippets.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_snippets( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$snippets = get_option( 'wp_superpowers_snippets', array() );
		return new WP_REST_Response( array( 'snippets' => is_array( $snippets ) ? $snippets : array() ), 200 );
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
		update_option( 'wp_superpowers_snippets', $snippets, false );
		return new WP_REST_Response( array( 'snippets' => $snippets ), 200 );
	}

	/**
	 * Get custom post types config.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_cpts( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$cpts = get_option( 'wp_superpowers_cpts', array() );
		return new WP_REST_Response( array( 'cpts' => is_array( $cpts ) ? $cpts : array() ), 200 );
	}

	/**
	 * Save custom post types config.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_cpts( $request ) {
		$raw  = $request->get_param( 'cpts' );
		$cpts = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $row ) {
				$slug = sanitize_key( $row['slug'] ?? '' );
				if ( ! $slug ) {
					continue;
				}
				$cpts[] = array(
					'slug'         => $slug,
					'label'        => sanitize_text_field( $row['label'] ?? $slug ),
					'singular'     => sanitize_text_field( $row['singular'] ?? $slug ),
					'public'       => ! isset( $row['public'] ) || (bool) $row['public'],
					'has_archive'  => ! empty( $row['has_archive'] ),
					'show_in_rest' => ! isset( $row['show_in_rest'] ) || (bool) $row['show_in_rest'],
					'menu_icon'    => sanitize_text_field( $row['menu_icon'] ?? 'dashicons-admin-post' ),
					'supports'     => is_array( $row['supports'] ?? null ) ? array_map( 'sanitize_key', $row['supports'] ) : array( 'title', 'editor' ),
					'taxonomies'   => is_array( $row['taxonomies'] ?? null ) ? array_map( 'sanitize_key', $row['taxonomies'] ) : array(),
				);
			}
		}
		update_option( 'wp_superpowers_cpts', $cpts, false );
		flush_rewrite_rules();
		return new WP_REST_Response( array( 'cpts' => $cpts ), 200 );
	}

	/**
	 * Get menu editor config.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_menu_editor( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$config = get_option( 'wp_superpowers_menu_editor', array() );
		$items  = get_option( 'wp_superpowers_menu_items', array() );
		return new WP_REST_Response(
			array(
				'config' => is_array( $config ) ? $config : array(),
				'items'  => is_array( $items ) ? $items : array(),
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
		update_option( 'wp_superpowers_menu_editor', $config, false );
		return new WP_REST_Response( array( 'config' => $config ), 200 );
	}

	/**
	 * List media folders.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_media_folders( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		try {
			$payload = \WP_Superpowers\Modules\MediaLibrary\Organizer\Module::get_tree_payload();
		} catch ( \Throwable $e ) {
			return new WP_Error(
				'media_folders_error',
				$e->getMessage(),
				array( 'status' => 500 )
			);
		}
		return new WP_REST_Response( $payload, 200 );
	}

	/**
	 * Create/rename/delete media folders.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function save_media_folders( $request ) {
		// Prefer `op` — `action` is a reserved WP query var and some hosts block it in POST bodies.
		$op_param = $request->get_param( 'op' );
		$op       = sanitize_key( (string) ( $op_param ? $op_param : $request->get_param( 'action' ) ) );
		$name     = sanitize_text_field( (string) $request->get_param( 'name' ) );
		$id       = (int) $request->get_param( 'id' );

		if ( ! taxonomy_exists( 'wp_superpowers_media_folder' ) ) {
			return new WP_Error(
				'taxonomy_missing',
				__( 'Media folders taxonomy is not registered. Enable the Media Library Organizer module.', 'wp-superpowers' ),
				array( 'status' => 503 )
			);
		}

		if ( 'create' === $op ) {
			if ( ! $name ) {
				return new WP_Error( 'invalid', __( 'Folder name required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$result = wp_insert_term( $name, 'wp_superpowers_media_folder' );
			if ( is_wp_error( $result ) ) {
				return $result;
			}
		} elseif ( 'rename' === $op ) {
			if ( ! $id || ! $name ) {
				return new WP_Error( 'invalid', __( 'Folder id and name required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$result = wp_update_term( $id, 'wp_superpowers_media_folder', array( 'name' => $name ) );
			if ( is_wp_error( $result ) ) {
				return $result;
			}
		} elseif ( 'delete' === $op ) {
			if ( ! $id ) {
				return new WP_Error( 'invalid', __( 'Folder id required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$term   = get_term( $id, 'wp_superpowers_media_folder' );
			$tt_id  = ( $term && ! is_wp_error( $term ) ) ? (int) $term->term_taxonomy_id : 0;
			$result = wp_delete_term( $id, 'wp_superpowers_media_folder' );
			if ( is_wp_error( $result ) ) {
				return $result;
			}
			if ( $tt_id ) {
				wp_update_term_count_now( array( $tt_id ), 'wp_superpowers_media_folder' );
			}
		} elseif ( 'style' === $op ) {
			if ( ! $id ) {
				return new WP_Error( 'invalid', __( 'Folder id required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$term = get_term( $id, 'wp_superpowers_media_folder' );
			if ( ! $term || is_wp_error( $term ) ) {
				return new WP_Error( 'not_found', __( 'Folder not found.', 'wp-superpowers' ), array( 'status' => 404 ) );
			}

			$allowed_icons = array(
				'category',
				'open-folder',
				'star-filled',
				'heart',
				'tag',
				'images-alt2',
				'archive',
				'portfolio',
			);

			if ( null !== $request->get_param( 'color' ) ) {
				$raw_color = (string) $request->get_param( 'color' );
				if ( '' === $raw_color ) {
					delete_term_meta( $id, 'wp_superpowers_color' );
				} else {
					$color = sanitize_hex_color( $raw_color );
					if ( ! $color ) {
						return new WP_Error( 'invalid', __( 'Invalid color.', 'wp-superpowers' ), array( 'status' => 400 ) );
					}
					update_term_meta( $id, 'wp_superpowers_color', $color );
				}
			}

			if ( null !== $request->get_param( 'icon' ) ) {
				$icon = sanitize_key( (string) $request->get_param( 'icon' ) );
				if ( ! in_array( $icon, $allowed_icons, true ) ) {
					return new WP_Error( 'invalid', __( 'Invalid icon.', 'wp-superpowers' ), array( 'status' => 400 ) );
				}
				update_term_meta( $id, 'wp_superpowers_icon', $icon );
			}
		} elseif ( $op ) {
			return new WP_Error( 'invalid', __( 'Unknown folder operation.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		return $this->get_media_folders( $request );
	}

	/**
	 * Assign attachments to a folder (or clear with folder_id 0).
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function assign_media_folders( $request ) {
		$ids       = $request->get_param( 'ids' );
		$folder_id = (int) $request->get_param( 'folder_id' );

		if ( ! is_array( $ids ) || empty( $ids ) ) {
			return new WP_Error( 'invalid', __( 'Attachment ids required.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		$affected_tt = array();
		$updated     = 0;

		foreach ( $ids as $raw_id ) {
			$id = (int) $raw_id;
			if ( ! $id || ! current_user_can( 'edit_post', $id ) ) {
				continue;
			}

			// Collect old term taxonomy IDs for recount.
			$old = wp_get_object_terms( $id, 'wp_superpowers_media_folder', array( 'fields' => 'tt_ids' ) );
			if ( ! is_wp_error( $old ) ) {
				foreach ( $old as $tt ) {
					$affected_tt[ (int) $tt ] = true;
				}
			}

			if ( $folder_id > 0 ) {
				wp_set_object_terms( $id, array( $folder_id ), 'wp_superpowers_media_folder', false );
				$term = get_term( $folder_id, 'wp_superpowers_media_folder' );
				if ( $term && ! is_wp_error( $term ) ) {
					$affected_tt[ (int) $term->term_taxonomy_id ] = true;
				}
			} else {
				wp_set_object_terms( $id, array(), 'wp_superpowers_media_folder', false );
			}
			clean_object_term_cache( $id, 'wp_superpowers_media_folder' );
			++$updated;
		}

		if ( ! empty( $affected_tt ) ) {
			wp_update_term_count_now( array_keys( $affected_tt ), 'wp_superpowers_media_folder' );
		}

		$data            = $this->get_media_folders( $request )->get_data();
		$data['updated'] = $updated;
		return new WP_REST_Response( $data, 200 );
	}

	/**
	 * Replace, rename, or regenerate an attachment file from the Media Library grid.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function save_media_file( $request ) {
		$id = (int) $request->get_param( 'id' );
		$op = sanitize_key( (string) $request->get_param( 'op' ) );

		if ( ! $id ) {
			return new WP_Error( 'invalid', __( 'Attachment id required.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		if ( ! current_user_can( 'edit_post', $id ) ) {
			return new WP_Error( 'forbidden', __( 'You cannot edit this attachment.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}

		if ( 'attachment' !== get_post_type( $id ) ) {
			return new WP_Error( 'invalid', __( 'Invalid attachment.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		if ( 'replace' === $op ) {
			$files = $request->get_file_params();
			$file  = isset( $files['file'] ) ? $files['file'] : null;
			if ( ! is_array( $file ) || empty( $file['name'] ) ) {
				return new WP_Error( 'invalid', __( 'File required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$result = \WP_Superpowers\Modules\MediaLibrary\Organizer\Module::do_replace_file( $id, $file );
		} elseif ( 'rename' === $op ) {
			$basename = sanitize_text_field( (string) $request->get_param( 'basename' ) );
			$result   = \WP_Superpowers\Modules\MediaLibrary\Organizer\Module::do_rename_file( $id, $basename );
		} elseif ( 'regenerate' === $op ) {
			if ( ! \WP_Superpowers\Modules\MediaLibrary\Organizer\Module::regenerate_attachment_sizes( $id ) ) {
				return new WP_Error(
					'regenerate_failed',
					__( 'Could not regenerate thumbnails for this attachment.', 'wp-superpowers' ),
					array( 'status' => 500 )
				);
			}
			$result = true;
		} else {
			return new WP_Error( 'invalid', __( 'Unknown file operation.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		require_once ABSPATH . 'wp-admin/includes/media.php';

		$post = get_post( $id );
		if ( ! $post ) {
			return new WP_Error( 'not_found', __( 'Attachment not found.', 'wp-superpowers' ), array( 'status' => 404 ) );
		}

		$attachment = wp_prepare_attachment_for_js( $post );
		if ( ! is_array( $attachment ) ) {
			return new WP_Error( 'prepare_failed', __( 'Could not prepare attachment data.', 'wp-superpowers' ), array( 'status' => 500 ) );
		}

		return new WP_REST_Response(
			array(
				'attachment' => $attachment,
			),
			200
		);
	}

	/**
	 * List images missing alt text.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_media_alt_text( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$ids   = get_posts(
			array(
				'post_type'      => 'attachment',
				'post_mime_type' => 'image',
				'post_status'    => 'inherit',
				'posts_per_page' => 100,
				'fields'         => 'ids',
			)
		);
		$items = array();
		foreach ( $ids as $id ) {
			$alt = get_post_meta( $id, '_wp_attachment_image_alt', true );
			if ( '' !== (string) $alt ) {
				continue;
			}
			$items[] = array(
				'id'    => (int) $id,
				'title' => get_the_title( $id ),
				'url'   => wp_get_attachment_url( $id ),
				'thumb' => wp_get_attachment_image_url( $id, 'thumbnail' ),
				'alt'   => '',
			);
		}
		return new WP_REST_Response( array( 'items' => $items ), 200 );
	}

	/**
	 * Save alt text for an attachment.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function save_media_alt_text( $request ) {
		$id  = (int) $request->get_param( 'id' );
		$alt = sanitize_text_field( (string) $request->get_param( 'alt' ) );
		if ( ! $id || ! current_user_can( 'edit_post', $id ) ) {
			return new WP_Error( 'forbidden', __( 'Cannot edit this attachment.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}
		update_post_meta( $id, '_wp_attachment_image_alt', $alt );
		return new WP_REST_Response(
			array(
				'id'  => $id,
				'alt' => $alt,
			),
			200
		);
	}

	/**
	 * Find unused attachments.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_media_unused( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		global $wpdb;

		$ids = get_posts(
			array(
				'post_type'      => 'attachment',
				'post_status'    => 'inherit',
				'posts_per_page' => 200, // phpcs:ignore WordPress.WP.PostsPerPage -- unused-media scan intentionally checks more attachments than the default guidance cap.
				'fields'         => 'ids',
			)
		);

		$used = array();
		// Featured images.
		$thumbs = $wpdb->get_col( "SELECT meta_value FROM {$wpdb->postmeta} WHERE meta_key = '_thumbnail_id'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( $thumbs as $tid ) {
			$used[ (int) $tid ] = true;
		}

		$items = array();
		foreach ( $ids as $id ) {
			if ( isset( $used[ (int) $id ] ) ) {
				continue;
			}
			$url = wp_get_attachment_url( $id );
			if ( ! $url ) {
				continue;
			}
			$basename = basename( $url );
			$found    = (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$wpdb->prepare(
					"SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_status IN ('publish','draft','private','future') AND post_type NOT IN ('attachment','revision','nav_menu_item') AND (post_content LIKE %s OR post_content LIKE %s)",
					'%' . $wpdb->esc_like( $url ) . '%',
					'%' . $wpdb->esc_like( 'wp-image-' . $id ) . '%'
				)
			);
			if ( $found > 0 ) {
				continue;
			}
			// Also check attachment id in content / galleries via basename as soft check.
			$found2 = (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$wpdb->prepare(
					"SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_status IN ('publish','draft','private','future') AND post_type NOT IN ('attachment','revision','nav_menu_item') AND post_content LIKE %s",
					'%' . $wpdb->esc_like( $basename ) . '%'
				)
			);
			if ( $found2 > 0 ) {
				continue;
			}

			$items[] = array(
				'id'    => (int) $id,
				'title' => get_the_title( $id ),
				'url'   => $url,
				'thumb' => wp_get_attachment_image_url( $id, 'thumbnail' ),
				'mime'  => get_post_mime_type( $id ),
			);
		}

		return new WP_REST_Response( array( 'items' => $items ), 200 );
	}

	/**
	 * Delete one unused attachment.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function delete_media_unused( $request ) {
		$id = (int) $request->get_param( 'id' );
		if ( ! $id || ! current_user_can( 'delete_post', $id ) ) {
			return new WP_Error( 'forbidden', __( 'Cannot delete this attachment.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}
		$deleted = wp_delete_attachment( $id, true );
		if ( ! $deleted ) {
			return new WP_Error( 'failed', __( 'Delete failed.', 'wp-superpowers' ), array( 'status' => 500 ) );
		}
		return new WP_REST_Response( array( 'deleted' => $id ), 200 );
	}

	/**
	 * Get custom field groups.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_field_groups( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$groups = get_option( 'wp_superpowers_field_groups', array() );
		return new WP_REST_Response( array( 'groups' => is_array( $groups ) ? $groups : array() ), 200 );
	}

	/**
	 * Save custom field groups.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_field_groups( $request ) {
		$raw    = $request->get_param( 'groups' );
		$groups = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $group ) {
				$id     = sanitize_key( $group['id'] ?? wp_generate_uuid4() );
				$fields = array();
				if ( is_array( $group['fields'] ?? null ) ) {
					foreach ( $group['fields'] as $field ) {
						$key = sanitize_key( $field['key'] ?? '' );
						if ( ! $key ) {
							continue;
						}
						$fields[] = array(
							'key'     => $key,
							'label'   => sanitize_text_field( $field['label'] ?? $key ),
							'type'    => in_array( $field['type'] ?? 'text', array( 'text', 'textarea', 'number', 'url', 'image', 'true_false', 'select' ), true ) ? $field['type'] : 'text',
							'options' => sanitize_textarea_field( $field['options'] ?? '' ),
						);
					}
				}
				$groups[] = array(
					'id'         => $id,
					'label'      => sanitize_text_field( $group['label'] ?? __( 'Custom Fields', 'wp-superpowers' ) ),
					'post_types' => is_array( $group['post_types'] ?? null ) ? array_map( 'sanitize_key', $group['post_types'] ) : array( 'post' ),
					'fields'     => $fields,
				);
			}
		}
		update_option( 'wp_superpowers_field_groups', $groups, false );
		return new WP_REST_Response( array( 'groups' => $groups ), 200 );
	}

	/**
	 * Send a test SMTP email.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function send_smtp_test( $request ) {
		$to_param = $request->get_param( 'to' );
		$to       = sanitize_email( (string) ( $to_param ? $to_param : get_option( 'admin_email' ) ) );

		$ok = wp_mail(
			$to,
			__( 'WP Superpowers SMTP test', 'wp-superpowers' ),
			__( 'If you received this email, SMTP is working.', 'wp-superpowers' )
		);
		return new WP_REST_Response(
			array(
				'sent' => (bool) $ok,
				'to'   => $to,
			),
			200
		);
	}

	/**
	 * Get contact forms.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_contact_forms( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$forms = get_option( 'wp_superpowers_contact_forms', array() );
		return new WP_REST_Response( array( 'forms' => is_array( $forms ) ? $forms : array() ), 200 );
	}

	/**
	 * Save contact forms.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_contact_forms( $request ) {
		$raw   = $request->get_param( 'forms' );
		$forms = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $form ) {
				$id     = sanitize_key( $form['id'] ?? wp_generate_uuid4() );
				$fields = array();
				if ( is_array( $form['fields'] ?? null ) ) {
					foreach ( $form['fields'] as $field ) {
						$key = sanitize_key( $field['key'] ?? '' );
						if ( ! $key ) {
							continue;
						}
						$fields[] = array(
							'key'      => $key,
							'label'    => sanitize_text_field( $field['label'] ?? $key ),
							'type'     => in_array( $field['type'] ?? 'text', array( 'text', 'email', 'textarea' ), true ) ? $field['type'] : 'text',
							'required' => ! empty( $field['required'] ),
						);
					}
				}
				$forms[] = array(
					'id'              => $id,
					'label'           => sanitize_text_field( $form['label'] ?? 'Contact' ),
					'recipient'       => sanitize_email( $form['recipient'] ?? get_option( 'admin_email' ) ),
					'subject'         => sanitize_text_field( $form['subject'] ?? '' ),
					'success_message' => sanitize_text_field( $form['success_message'] ?? __( 'Thank you! Your message has been sent.', 'wp-superpowers' ) ),
					'button_label'    => sanitize_text_field( $form['button_label'] ?? __( 'Send', 'wp-superpowers' ) ),
					'fields'          => $fields,
				);
			}
		}
		update_option( 'wp_superpowers_contact_forms', $forms, false );
		return new WP_REST_Response( array( 'forms' => $forms ), 200 );
	}

	/**
	 * Get contact submissions.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_contact_submissions( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$subs = get_option( 'wp_superpowers_contact_submissions', array() );
		$subs = is_array( $subs ) ? array_reverse( $subs ) : array();
		return new WP_REST_Response( array( 'submissions' => $subs ), 200 );
	}

	/**
	 * Clear contact submissions.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function clear_contact_submissions( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		update_option( 'wp_superpowers_contact_submissions', array(), false );
		return new WP_REST_Response( array( 'submissions' => array() ), 200 );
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
				$settings[ $row['option_name'] ] = maybe_unserialize( $row['option_value'] );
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

<?php
/**
 * Shared REST controller behavior.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin\Rest;

use WP_REST_Controller;
use WP_Superpowers\Core\ModuleManager;
use WP_Superpowers\Core\Settings;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Base controller for plugin REST endpoints.
 *
 * @since 1.1.0
 */
abstract class AbstractRestController extends WP_REST_Controller {

	/**
	 * Module manager.
	 *
	 * @var ModuleManager
	 */
	protected $modules;

	/**
	 * Constructor.
	 *
	 * @param ModuleManager $modules Module manager.
	 */
	public function __construct( ModuleManager $modules ) {
		$this->namespace = 'wp-superpowers/v1';
		$this->modules   = $modules;
	}

	/**
	 * Check administrator access.
	 *
	 * @return bool
	 */
	public function permissions_check(): bool {
		return current_user_can( 'manage_options' );
	}

	/**
	 * Check Media Library access.
	 *
	 * @return bool
	 */
	public function media_permissions_check(): bool {
		return current_user_can( 'upload_files' );
	}

	/**
	 * Check a capability and module enabled state.
	 *
	 * @param string $module_id Module ID.
	 * @param string $capability Required capability.
	 * @return bool
	 */
	protected function module_permissions_check( string $module_id, string $capability = 'manage_options' ): bool {
		$module = $this->modules->get( $module_id );
		return $module
			&& current_user_can( $capability )
			&& Settings::is_module_enabled( $module_id, $module->default_enabled() );
	}
}

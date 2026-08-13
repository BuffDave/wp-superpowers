<?php
/**
 * Main plugin bootstrap.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Core;

use WP_Superpowers\Admin\AdminPage;
use WP_Superpowers\Admin\Rest\AdminUxController;
use WP_Superpowers\Admin\Rest\CodeSnippetsController;
use WP_Superpowers\Admin\Rest\ContentEditorController;
use WP_Superpowers\Admin\Rest\DevToolsController;
use WP_Superpowers\Admin\Rest\ImageOptimizerController;
use WP_Superpowers\Admin\Rest\MailFormsController;
use WP_Superpowers\Admin\Rest\MediaOrganizerController;
use WP_Superpowers\Admin\Rest\ModulesController;
use WP_Superpowers\Admin\Rest\SecurityController;
use WP_Superpowers\Admin\Rest\SeoUtilityController;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Singleton that wires the plugin together.
 *
 * @since 1.0.0
 */
class Plugin {

	/**
	 * Singleton instance.
	 *
	 * @var Plugin|null
	 */
	private static $instance = null;

	/**
	 * Module manager.
	 *
	 * @var ModuleManager
	 */
	private $modules;

	/**
	 * Get singleton.
	 *
	 * @return Plugin
	 * @since 1.0.0
	 */
	public static function instance(): Plugin {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Private constructor.
	 *
	 * @since 1.0.0
	 */
	private function __construct() {
		$this->modules = new ModuleManager();
	}

	/**
	 * Boot the plugin.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function boot(): void {
		load_plugin_textdomain( 'wp-superpowers', false, dirname( WP_SUPERPOWERS_BASENAME ) . '/languages' );

		$this->modules->register();

		// Register REST before module boot so a module failure cannot skip route registration.
		add_action( 'rest_api_init', array( $this, 'register_rest' ) );

		$this->modules->boot_enabled();

		if ( is_admin() ) {
			( new AdminPage( $this->modules ) )->register();
		}
	}

	/**
	 * Register REST controllers.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register_rest(): void {
		$controllers = array(
			new ModulesController( $this->modules ),
			new DevToolsController( $this->modules ),
			new SeoUtilityController( $this->modules ),
			new ContentEditorController( $this->modules ),
			new AdminUxController( $this->modules ),
			new MediaOrganizerController( $this->modules ),
			new ImageOptimizerController( $this->modules ),
			new MailFormsController( $this->modules ),
			new SecurityController( $this->modules ),
			new CodeSnippetsController( $this->modules ),
		);

		foreach ( $controllers as $controller ) {
			$controller->register_routes();
		}
	}

	/**
	 * Module manager accessor.
	 *
	 * @return ModuleManager
	 * @since 1.0.0
	 */
	public function modules(): ModuleManager {
		return $this->modules;
	}
}

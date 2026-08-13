<?php
/**
 * Admin page that mounts the React dashboard.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin;

use WP_Superpowers\Core\ModuleManager;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the top-level admin menu and enqueues the React app.
 *
 * @since 1.0.0
 */
class AdminPage {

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
		$this->modules = $modules;
	}

	/**
	 * Hook into WordPress admin.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register(): void {
		add_action( 'admin_menu', array( $this, 'add_menu' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue' ) );
	}

	/**
	 * Add top-level menu page.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function add_menu(): void {
		add_menu_page(
			__( 'WP Superpowers', 'wp-superpowers' ),
			__( 'Superpowers', 'wp-superpowers' ),
			'manage_options',
			'wp-superpowers',
			array( $this, 'render' ),
			'dashicons-superhero',
			58
		);
	}

	/**
	 * Render the React root element.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function render(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		echo '<div class="wrap"><div id="wp-superpowers-root"></div></div>';
	}

	/**
	 * Enqueue built assets on our admin page only.
	 *
	 * @param string $hook Current admin page hook.
	 * @return void
	 * @since 1.0.0
	 */
	public function enqueue( string $hook ): void {
		if ( 'toplevel_page_wp-superpowers' !== $hook ) {
			return;
		}

		$asset_file = WP_SUPERPOWERS_PATH . 'build/index.asset.php';
		$asset      = file_exists( $asset_file )
			? require $asset_file
			: array(
				'dependencies' => array( 'wp-element', 'wp-components', 'wp-api-fetch', 'wp-i18n' ),
				'version'      => WP_SUPERPOWERS_VERSION,
			);

		$script_path = WP_SUPERPOWERS_PATH . 'build/index.js';
		$style_path  = WP_SUPERPOWERS_PATH . 'build/index.css';

		if ( file_exists( $script_path ) ) {
			wp_enqueue_script(
				'wp-superpowers-admin',
				WP_SUPERPOWERS_URL . 'build/index.js',
				$asset['dependencies'],
				$asset['version'],
				true
			);

			wp_localize_script(
				'wp-superpowers-admin',
				'wpSuperpowers',
				array(
					'restUrl'                 => esc_url_raw( rest_url( 'wp-superpowers/v1' ) ),
					'nonce'                   => wp_create_nonce( 'wp_rest' ),
					'version'                 => WP_SUPERPOWERS_VERSION,
					'motto'                   => __( "You don't need another plugin. You just have to pick the right one.", 'wp-superpowers' ),
					'categories'              => ModuleManager::categories(),
					'imageOptimizerWorkerUrl' => esc_url_raw( WP_SUPERPOWERS_URL . 'build/image-optimizer-worker.js' ),
				)
			);
		}

		if ( file_exists( $style_path ) ) {
			wp_enqueue_style(
				'wp-superpowers-admin',
				WP_SUPERPOWERS_URL . 'build/index.css',
				array( 'wp-components' ),
				$asset['version']
			);
		}

		wp_enqueue_style( 'wp-components' );
	}
}

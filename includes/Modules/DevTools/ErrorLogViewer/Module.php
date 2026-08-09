<?php
/**
 * Error Log Viewer module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\DevTools\ErrorLogViewer;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Exposes the PHP error log via the dashboard REST action.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'error-log-viewer';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Error Log Viewer', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Browse the PHP error log from the Superpowers dashboard — no SSH required.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'dev-tools';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		// Data served via ModulesController::get_error_log when this module is enabled.
		// Marker used by the React UI to know the feature is available.
	}
}

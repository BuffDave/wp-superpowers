<?php
/**
 * REST API Inspector module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\DevTools\RestApiInspector;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Lists registered REST routes in the dashboard.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'rest-api-inspector';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'REST API Inspector', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Inspect every registered REST API route and its HTTP methods.', 'wp-superpowers' );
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
		// Served via ModulesController::get_rest_routes.
	}
}

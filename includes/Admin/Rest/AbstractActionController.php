<?php
/**
 * Shared action-route registration.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers a focused set of module action routes.
 *
 * @since 1.1.0
 */
abstract class AbstractActionController extends AbstractRestController {

	/**
	 * Route definitions.
	 *
	 * @return array<int, array<string, mixed>>
	 */
	abstract protected function routes(): array;

	/**
	 * Register this controller's routes.
	 *
	 * @return void
	 */
	public function register_routes(): void {
		foreach ( $this->routes() as $route ) {
			$module_id  = $route['module'];
			$capability = $route['capability'] ?? 'manage_options';

			register_rest_route(
				$this->namespace,
				$route['path'],
				array(
					'methods'             => $route['methods'],
					'callback'            => array( $this, $route['callback'] ),
					'permission_callback' => function () use ( $module_id, $capability ): bool {
						return $this->module_permissions_check( $module_id, $capability );
					},
				)
			);
		}
	}
}
